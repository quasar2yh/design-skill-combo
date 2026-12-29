// 파티클 풀: 스프라이트(섬광·연기·고리·그을음), 불꽃(GPU 해석식), 파편(조명을 받는 작은 판금 조각)
// 모두 고정 크기 풀이라 플레이 중에 새로 할당하지 않습니다.

import * as THREE from 'three';
import { Rng } from '../util.js';
import { Kit, paint } from './kit.js';
import { hullMaterial, shared } from './materials.js';
import { premultiplied, quadGeometry, upload } from './projectiles.js';

export const SPRITE = { GLOW: 0, STAR: 1, RING: 2, SMOKE: 3, SCORCH: 4, BLAST: 5 };

const SPRITE_FRAG = /* glsl */ `
  uniform sampler2D uNoise;
  varying vec2 vQ; varying vec4 vData; varying vec3 vC;
  void main() {
    float type = vData.x; float t = vData.y; float seed = vData.w;
    float r = length( vQ );
    if ( r > 1.0 ) discard;
    vec3 col = vec3( 0.0 ); float a = 0.0;
    float inv = 1.0 - t;
    if ( type < 0.5 ) {
      float k = 1.0 - r;
      col = vC * ( k * k * 1.2 + 1.0 - smoothstep( 0.0, 0.35, r ) ) * inv * inv;
    } else if ( type < 1.5 ) {
      // 총구 섬광: 뾰족한 갈래
      float ang = atan( vQ.y, vQ.x );
      float spikes = 0.42 + 0.58 * pow( abs( cos( ang * 2.5 + seed * 6.28 ) ), 6.0 );
      float k = 1.0 - smoothstep( spikes * 0.12, spikes, r );
      col = ( vC * k * 1.6 + vec3( 1.0 ) * ( 1.0 - smoothstep( 0.02, 0.3, r ) ) * 2.2 ) * inv;
    } else if ( type < 2.5 ) {
      // 충격파 고리
      float w = mix( 0.22, 0.04, t ) * ( seed > 0.0 ? seed : 1.0 );
      float k = 1.0 - smoothstep( 0.0, w, abs( r - 0.96 + w ) );
      col = vC * k * inv * inv;
    } else if ( type < 3.5 ) {
      // 연기
      float n = texture2D( uNoise, vQ * 0.17 + seed * 7.3 + t * 0.05 ).r;
      float k = 1.0 - smoothstep( 0.25, 1.0, r + ( n - 0.5 ) * 0.9 );
      a = k * inv * inv * 0.5 * smoothstep( 0.0, 0.12, t );
      col = vC * a;
    } else if ( type < 4.5 ) {
      // 바닥 그을음
      float ang = atan( vQ.y, vQ.x );
      float n = texture2D( uNoise, vQ * 0.23 + seed * 3.7 ).r * 0.6 + texture2D( uNoise, vec2( ang * 0.159 * 2.0 + seed, r * 0.1 ) ).r * 0.4;
      float k = 1.0 - smoothstep( 0.10, 0.95, r + ( n - 0.5 ) * 0.8 );
      a = k * 0.6 * ( 1.0 - smoothstep( 0.72, 1.0, t ) );
      col = vC * ( 1.0 - smoothstep( 0.0, 0.5, r + ( n - 0.5 ) * 0.5 ) ) * exp( - t * 26.0 );
    } else {
      // 폭발: 중심에서 구멍이 뚫리며 찢어지는 불덩이
      float n = texture2D( uNoise, vQ * 0.24 + seed * 5.1 - t * 0.12 ).r * 0.7 + texture2D( uNoise, vQ * 0.55 + seed * 2.3 ).g * 0.5;
      float shell = 1.0 - smoothstep( 0.55, 1.0, r + ( n - 0.6 ) * 0.7 );
      float hole = smoothstep( t * 1.35 - 0.25, t * 1.35 + 0.25, r * 0.75 + n * 0.55 );
      float k = shell * hole;
      vec3 heat = mix( vec3( 1.0, 0.86, 0.66 ) * 2.6, vC, smoothstep( 0.08, 0.5, t + r * 0.3 ) );
      // 색이 남은 채 굳으면 물감 얼룩처럼 보이므로 금세 연기로 식힙니다.
      float cool = smoothstep( 0.3, 0.62, t + ( n - 0.6 ) * 0.4 );
      a = k * inv * mix( 0.85, 0.6, cool );
      col = mix( heat * k * inv, vec3( 0.05, 0.046, 0.048 ) * a, cool );
    }
    gl_FragColor = vec4( col, a );
  }`;

const FIELDS = ['x', 'y', 'z', 's0', 's1', 'age', 'life', 'type', 'rot', 'seed', 'r', 'g', 'b', 'vx', 'vy', 'vz'];
const NONE = {};

/** 판 하나로 그리는 효과 모음. ground면 바닥에 눕고, 아니면 카메라를 봅니다. */
export class SpriteBatch {
  constructor(scene, capacity, { ground = false, order = 10 } = {}) {
    this.capacity = capacity;
    this.n = 0;
    for (const f of FIELDS) this[f] = new Float32Array(capacity);
    const [geo, a] = quadGeometry(capacity, { iPos: 4, iData: 4, iCol: 3 });
    this.geo = geo;
    this.a = a;
    this.mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        ...premultiplied,
        side: THREE.DoubleSide,
        uniforms: { uNoise: shared.uNoise },
        vertexShader: /* glsl */ `
          attribute vec4 iPos; attribute vec4 iData; attribute vec3 iCol;
          varying vec2 vQ; varying vec4 vData; varying vec3 vC;
          void main() {
            vQ = position.xy; vData = iData; vC = iCol;
            float c = cos( iData.z ), s = sin( iData.z );
            vec2 q = vec2( position.x * c - position.y * s, position.x * s + position.y * c ) * iPos.w;
            ${
              ground
                ? 'vec4 mv = viewMatrix * vec4( iPos.x + q.x, iPos.y, iPos.z + q.y, 1.0 );'
                : 'vec4 mv = viewMatrix * vec4( iPos.xyz, 1.0 ); mv.xy += q; mv.z += min( iPos.w, 1.0 ) * 0.6;'
            }
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: SPRITE_FRAG,
      }),
    );
    if (ground) {
      this.mesh.material.polygonOffset = true;
      this.mesh.material.polygonOffsetFactor = -2;
      this.mesh.material.polygonOffsetUnits = -2;
    }
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
    scene.add(this.mesh);
  }

  clear() {
    this.n = 0;
  }

  add(type, x, y, z, s0, s1, life, color, o = NONE) {
    let i = this.n;
    if (i >= this.capacity) {
      // 가득 차면 수명이 가장 많이 지난 것을 덮어씁니다.
      let k = -1;
      for (let j = 0; j < this.n; j++) {
        const f = this.age[j] / this.life[j];
        if (f > k) {
          k = f;
          i = j;
        }
      }
    } else this.n++;
    this.x[i] = x;
    this.y[i] = y;
    this.z[i] = z;
    this.s0[i] = s0;
    this.s1[i] = s1;
    this.age[i] = 0;
    this.life[i] = life;
    this.type[i] = type;
    this.rot[i] = o.rot || 0;
    this.seed[i] = o.seed || 0;
    this.r[i] = color[0];
    this.g[i] = color[1];
    this.b[i] = color[2];
    this.vx[i] = o.vx || 0;
    this.vy[i] = o.vy || 0;
    this.vz[i] = o.vz || 0;
  }

  update(dt) {
    const { iPos, iData, iCol } = this.a;
    for (let i = this.n - 1; i >= 0; i--) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) {
        const last = --this.n;
        if (last !== i) for (const f of FIELDS) this[f][i] = this[f][last];
      }
    }
    for (let i = 0; i < this.n; i++) {
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      this.z[i] += this.vz[i] * dt;
      const t = this.age[i] / this.life[i];
      const e = 1 - (1 - t) * (1 - t) * (1 - t); // 처음에 빠르게 커지고 천천히 멈춤
      iPos.setXYZW(i, this.x[i], this.y[i], this.z[i], this.s0[i] + (this.s1[i] - this.s0[i]) * e);
      iData.setXYZW(i, this.type[i], t, this.rot[i], this.seed[i]);
      iCol.setXYZ(i, this.r[i], this.g[i], this.b[i]);
    }
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    upload(iPos, this.n);
    upload(iData, this.n);
    upload(iCol, this.n);
  }
}

/** 불꽃. 생성할 때만 값을 쓰고, 이후 위치는 정점 셰이더가 시간으로 계산합니다(공기 저항 + 중력 + 바닥 튕김). */
export class Sparks {
  constructor(scene, capacity = 900) {
    this.capacity = capacity;
    this.head = 0;
    this.time = 0;
    this.last = -10;
    const [geo, a] = quadGeometry(capacity, { iA: 4, iB: 4, iC: 4 });
    geo.instanceCount = capacity;
    this.a = a;
    this.attributes = Object.values(a);
    for (let i = 0; i < capacity; i++) a.iA.array[i * 4 + 3] = -100;
    this.u = { uT: { value: 0 } };
    this.mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        ...premultiplied,
        side: THREE.DoubleSide,
        uniforms: this.u,
        vertexShader: /* glsl */ `
          attribute vec4 iA; // 시작 위치, 태어난 시각
          attribute vec4 iB; // 속도, 수명
          attribute vec4 iC; // 색, 굵기
          uniform float uT;
          varying vec2 vQ; varying vec3 vC; varying float vK;
          vec3 at( float t ) {
            float k = 3.2;
            vec3 p = iA.xyz + iB.xyz * ( 1.0 - exp( - k * t ) ) / k;
            p.y -= 5.5 * t * t;
            p.y = abs( p.y - 0.04 ) * ( p.y < 0.04 ? 0.35 : 1.0 ) + 0.04;
            return p;
          }
          void main() {
            float t = uT - iA.w;
            float life = t / max( iB.w, 1e-3 );
            vQ = position.xy;
            vK = 1.0 - life;
            vC = iC.rgb;
            if ( life < 0.0 || life >= 1.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
            vec4 a = viewMatrix * vec4( at( max( t - 0.028, 0.0 ) ), 1.0 );
            vec4 b = viewMatrix * vec4( at( t ), 1.0 );
            vec2 d = b.xy - a.xy;
            float l = length( d );
            d = l > 1e-4 ? d / l : vec2( 0.0, 1.0 );
            float w = iC.w * ( 0.45 + 0.55 * vK );
            vec4 mv = mix( a, b, position.y * 0.5 + 0.5 );
            mv.xy += vec2( - d.y, d.x ) * position.x * w + d * position.y * w;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying vec2 vQ; varying vec3 vC; varying float vK;
          void main() {
            float w = max( 1.0 - abs( vQ.x ), 0.0 );
            float k = w * w * smoothstep( - 1.0, 0.4, vQ.y ) * ( 1.0 - smoothstep( 0.7, 1.0, vQ.y ) );
            vec3 hot = mix( vC, vec3( 1.0 ), smoothstep( 0.55, 1.0, vK ) * 0.75 );
            gl_FragColor = vec4( hot * k * ( 0.5 + 2.6 * vK * vK ), 0.0 );
          }`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 13;
    scene.add(this.mesh);
    this.dirtyFrom = 0;
    this.dirtyCount = 0;
  }

  clear() {
    for (let i = 0; i < this.capacity; i++) this.a.iA.array[i * 4 + 3] = -100;
    this.dirtyFrom = 0;
    this.dirtyCount = this.capacity;
    this.last = -10;
  }

  add(x, y, z, vx, vy, vz, life, r, g, b, width) {
    const i = this.head;
    this.head = (this.head + 1) % this.capacity;
    this.a.iA.setXYZW(i, x, y, z, this.time);
    this.a.iB.setXYZW(i, vx, vy, vz, life);
    this.a.iC.setXYZW(i, r, g, b, width);
    if (this.dirtyCount === 0) this.dirtyFrom = i;
    this.dirtyCount = Math.min(this.capacity, this.dirtyCount + 1);
    this.last = Math.max(this.last, this.time + life);
  }

  update(dt) {
    this.time += dt;
    this.u.uT.value = this.time;
    this.mesh.visible = this.time < this.last;
    if (this.dirtyCount) {
      const end = this.dirtyFrom + this.dirtyCount;
      for (const at of this.attributes) {
        const s = at.itemSize;
        at.clearUpdateRanges();
        at.addUpdateRange(this.dirtyFrom * s, (Math.min(end, this.capacity) - this.dirtyFrom) * s);
        if (end > this.capacity) at.addUpdateRange(0, (end - this.capacity) * s);
        at.needsUpdate = true;
      }
      this.dirtyCount = 0;
    }
  }
}

/** 드론에서 떨어져 나온 판금 조각. 튕기고 구르다가 바닥에서 사라집니다. */
export class Debris {
  constructor(scene, capacity = 180) {
    this.capacity = capacity;
    this.n = 0;
    this.rng = new Rng(99);
    const k = new Kit();
    k.use(paint('#ffffff', 0.45, 0.5)).prism(
      [
        [-0.5, -0.32],
        [0.18, -0.42],
        [0.52, 0.05],
        [0.1, 0.42],
        [-0.42, 0.26],
      ],
      -0.13,
      0.13,
      { c: 0.05 },
    );
    const geo = k.build();
    const mat = hullMaterial({ instanced: true, rim: [0.05, 0.03, 0.03], grime: 1.4 });
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.fx = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    this.fx.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iFx', this.fx);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    scene.add(this.mesh);
    this.items = Array.from({ length: capacity }, () => ({
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      axis: new THREE.Vector3(),
      spin: 0,
      size: 0.1,
      age: 0,
      life: 1,
      c: null,
    }));
  }

  clear() {
    this.n = 0;
    this.mesh.count = 0;
  }

  swapOut(i) {
    const last = --this.n;
    const t = this.items[i];
    this.items[i] = this.items[last];
    this.items[last] = t;
  }

  add(x, y, z, vx, vy, vz, size, color, life = 2.4) {
    if (this.n >= this.capacity) {
      let k = 0;
      for (let i = 1; i < this.n; i++) if (this.items[i].age / this.items[i].life > this.items[k].age / this.items[k].life) k = i;
      this.swapOut(k);
    }
    const d = this.items[this.n++];
    const g = this.rng;
    d.p.set(x, y, z);
    d.v.set(vx, vy, vz);
    d.q.set(g.range(-1, 1), g.range(-1, 1), g.range(-1, 1), g.range(-1, 1)).normalize();
    d.axis.set(g.range(-1, 1), g.range(-0.4, 0.4), g.range(-1, 1)).normalize();
    d.spin = g.range(6, 20);
    d.size = size;
    d.age = 0;
    d.life = life * g.range(0.75, 1.2);
    d.c = color;
  }

  update(dt) {
    for (let i = this.n - 1; i >= 0; i--) {
      const d = this.items[i];
      d.age += dt;
      if (d.age >= d.life) {
        this.swapOut(i);
        continue;
      }
      d.v.y -= 15 * dt;
      const drag = Math.exp(-0.9 * dt);
      d.v.x *= drag;
      d.v.z *= drag;
      d.p.addScaledVector(d.v, dt);
      const onDeck = Math.abs(d.p.x) < 20.2 && Math.abs(d.p.z) < 20.2;
      const floor = d.size * 0.3;
      if (onDeck && d.p.y < floor && d.p.y > -0.6) {
        d.p.y = floor;
        if (d.v.y < 0) d.v.y *= -0.34;
        d.v.x *= 0.62;
        d.v.z *= 0.62;
        d.spin *= 0.45;
      }
      _q.setFromAxisAngle(d.axis, d.spin * dt);
      d.q.premultiply(_q);
    }
    for (let i = 0; i < this.n; i++) {
      const d = this.items[i];
      const left = d.life - d.age;
      _s.setScalar(d.size * Math.min(1, left / 0.35));
      _m.compose(d.p, d.q, _s);
      this.mesh.setMatrixAt(i, _m);
      this.mesh.instanceColor.setXYZ(i, d.c[0], d.c[1], d.c[2]);
      this.fx.setXYZW(i, Math.max(0, 0.3 - d.age * 2.2), 0, 0, 0);
    }
    this.mesh.count = this.n;
    this.mesh.visible = this.n > 0;
    upload(this.mesh.instanceMatrix, this.n);
    upload(this.mesh.instanceColor, this.n);
    upload(this.fx, this.n);
  }
}

const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _s = new THREE.Vector3();
