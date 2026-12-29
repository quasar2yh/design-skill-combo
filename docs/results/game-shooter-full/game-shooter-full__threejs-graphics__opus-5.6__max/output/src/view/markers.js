// 화면 밖의 적을 가리키는 가장자리 화살표. 후처리 뒤에 그려 언제나 또렷합니다.

import * as THREE from 'three';
import { TYPE } from '../sim/enemies.js';
import { shared } from './materials.js';
import { quadGeometry, upload } from './projectiles.js';

const MAX = 32;
const MERGE = 30; // 이 거리(px) 안의 화살표는 하나로 합치고 대신 키웁니다.
const COLORS = {
  [TYPE.CHARGER]: [1.0, 0.27, 0.2],
  [TYPE.MINI]: [1.0, 0.27, 0.2],
  [TYPE.SNIPER]: [1.0, 0.27, 0.2],
  [TYPE.SPLITTER]: [1.0, 0.36, 0.86],
};
const BOSS = [1.0, 0.2, 0.16];

export class Markers {
  constructor(scene) {
    const [geo, a] = quadGeometry(MAX, { iPos: 4, iCol: 4 });
    this.geo = geo;
    this.a = a;
    this.res = new THREE.Vector2(1, 1);
    this.insets = { top: 84, right: 34, bottom: 40, left: 34 };
    this.mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
        uniforms: { uRes: { value: this.res }, uTime: shared.uTime },
        vertexShader: /* glsl */ `
          attribute vec4 iPos; // 화면 px 위치, 각도, 크기(px)
          attribute vec4 iCol;
          uniform vec2 uRes;
          varying vec2 vQ; varying vec4 vC; varying float vS;
          void main() {
            vQ = position.xy * 1.25; vC = iCol; vS = iPos.w;
            float c = cos( iPos.z ), s = sin( iPos.z );
            vec2 q = vec2( vQ.x * c - vQ.y * s, vQ.x * s + vQ.y * c ) * iPos.w;
            vec2 p = ( iPos.xy + q ) / uRes * 2.0 - 1.0;
            gl_Position = vec4( p.x, - p.y, 0.0, 1.0 );
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vQ; varying vec4 vC; varying float vS;
          float seg( vec2 p, vec2 a, vec2 b ) {
            vec2 e = b - a, w = p - a;
            return length( w - e * clamp( dot( w, e ) / dot( e, e ), 0.0, 1.0 ) );
          }
          void main() {
            // 속이 찬 화살촉: 두 변과의 거리로 다각형 안팎을 계산합니다.
            vec2 p = vec2( vQ.x, abs( vQ.y ) );
            vec2 tip = vec2( 0.86, 0.0 ), wing = vec2( - 0.62, 0.72 ), notch = vec2( - 0.22, 0.0 );
            float d = min( seg( p, tip, wing ), seg( p, wing, notch ) );
            vec2 e1 = wing - tip, e2 = notch - wing;
            float s1 = e1.x * ( p.y - tip.y ) - e1.y * ( p.x - tip.x );
            float s2 = e2.x * ( p.y - wing.y ) - e2.y * ( p.x - wing.x );
            float sd = ( s1 > 0.0 && s2 > 0.0 ) ? - d : d;
            float px = 1.0 / vS;
            float fill = clamp( 0.5 - ( sd + 0.02 ) / px, 0.0, 1.0 );
            float line = clamp( 0.5 - ( sd - 0.13 ) / px, 0.0, 1.0 );
            vec3 col = mix( vec3( 0.03, 0.02, 0.02 ), vC.rgb, fill );
            gl_FragColor = vec4( col, max( fill, line * 0.85 ) * vC.a );
          }`,
      }),
    );
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
    this.slots = Array.from({ length: MAX }, () => ({ x: 0, y: 0, a: 0, s: 0, c: null, d: 0 }));
    this.n = 0;
  }

  place(view, x, z, color, base) {
    const p = view.project(x, 0.8, z, _p);
    if (p.depth > 0 && Math.abs(p.x) < 0.985 && Math.abs(p.y) < 0.985) return;
    const W = this.res.x;
    const H = this.res.y;
    const I = this.insets;
    const cx = (I.left + W - I.right) / 2;
    const cy = (I.top + H - I.bottom) / 2;
    let dx = ((p.x + 1) / 2) * W - cx;
    let dy = ((1 - p.y) / 2) * H - cy;
    if (p.depth <= 0) {
      dx = -dx;
      dy = Math.abs(dy) + H;
    }
    const hw = (W - I.left - I.right) / 2;
    const hh = (H - I.top - I.bottom) / 2;
    const k = Math.min(hw / Math.max(Math.abs(dx), 1), hh / Math.max(Math.abs(dy), 1));
    const px = cx + dx * Math.min(k, 1);
    const py = cy + dy * Math.min(k, 1);
    const far = Math.hypot(x - view.fx, z - view.fz);
    const near = Math.max(0, Math.min(1, (26 - far) / 16)); // 가까울수록 크고 진하게
    for (let i = 0; i < this.n; i++) {
      const s = this.slots[i];
      if (Math.abs(s.x - px) + Math.abs(s.y - py) < MERGE) {
        s.s = Math.min(s.s + 1.6, base * 2.1);
        s.near = Math.max(s.near, near);
        return;
      }
    }
    if (this.n >= MAX) return;
    const s = this.slots[this.n++];
    s.x = px;
    s.y = py;
    s.a = Math.atan2(dy, dx);
    s.s = base * (1 + 0.45 * near);
    s.c = color;
    s.near = near;
  }

  update(world, width, height, time) {
    this.res.set(width, height);
    this.n = 0;
    const playing = world.phase === 'wave' || world.phase === 'rest';
    if (playing) {
      const base = Math.max(11, Math.min(15, height / 66));
      if (world.boss.active && world.boss.state !== 'dying') this.place(world.view, world.boss.x, world.boss.z, BOSS, base * 1.7);
      for (const e of world.enemies.list) this.place(world.view, e.x, e.z, COLORS[e.type], base);
    }
    const { iPos, iCol } = this.a;
    for (let i = 0; i < this.n; i++) {
      const s = this.slots[i];
      const push = Math.sin(time * 7 + i) * 2.2 * (0.4 + s.near);
      iPos.setXYZW(i, s.x + Math.cos(s.a) * push, s.y + Math.sin(s.a) * push, s.a, s.s);
      iCol.setXYZW(i, s.c[0], s.c[1], s.c[2], 0.62 + 0.38 * s.near);
    }
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    upload(iPos, this.n);
    upload(iCol, this.n);
  }
}

const _p = { x: 0, y: 0, depth: 0 };
