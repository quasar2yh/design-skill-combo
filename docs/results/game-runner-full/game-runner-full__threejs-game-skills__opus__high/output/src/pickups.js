// 반딧불(인스턴싱 코어 + 포인트 후광) 풀과 "달의 가호" 파워업(단일 재사용 오브젝트).
import * as THREE from 'three';
import { CONFIG, laneX } from './config.js';
import { makePointsMaterial } from './materials.js';

const CAP = 160;
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

export class Fireflies {
  constructor(group) {
    this.group = group;
    const core = new THREE.IcosahedronGeometry(0.12, 1);
    // HDR 색 → 블룸
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(CONFIG.palette.firefly).multiplyScalar(3.2) });
    this.mesh = new THREE.InstancedMesh(core, mat, CAP);
    this.mesh.frustumCulled = false;
    for (let i = 0; i < CAP; i++) this.mesh.setMatrixAt(i, ZERO);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(this.mesh);

    const pos = new Float32Array(CAP * 3);
    const col = new Float32Array(CAP * 3);
    const size = new Float32Array(CAP);
    const alpha = new Float32Array(CAP);
    const c = new THREE.Color(CONFIG.palette.firefly).multiplyScalar(1.3);
    for (let i = 0; i < CAP; i++) {
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 1.15;
      alpha[i] = 0;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.haloMat = makePointsMaterial({ additive: true, flicker: 0.35 });
    this.halo = new THREE.Points(g, this.haloMat);
    this.halo.frustumCulled = false;
    group.add(this.halo);

    this.items = [];
    for (let i = 0; i < CAP; i++) this.items.push({ active: false, d: 0, lane: 0, x: 0, y: 0, phase: 0, slot: i });
    this.activeList = [];
    this._m = new THREE.Matrix4();
  }

  spawn(f) {
    const it = this.items.find((x) => !x.active);
    if (!it) return;
    it.active = true;
    it.d = f.d;
    it.lane = f.lane;
    it.x = laneX(f.lane);
    it.y = f.y;
    it.phase = (f.d * 0.37) % 6.28;
    this.activeList.push(it);
  }

  release(it) {
    it.active = false;
    this.mesh.setMatrixAt(it.slot, ZERO);
    this.halo.geometry.attributes.aAlpha.array[it.slot] = 0;
    const i = this.activeList.indexOf(it);
    if (i >= 0) this.activeList.splice(i, 1);
  }

  reset() {
    for (const it of this.activeList.slice()) this.release(it);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.halo.geometry.attributes.aAlpha.needsUpdate = true;
  }

  update(dist, time) {
    const posA = this.halo.geometry.attributes.position.array;
    const alphaA = this.halo.geometry.attributes.aAlpha.array;
    for (let i = this.activeList.length - 1; i >= 0; i--) {
      const it = this.activeList[i];
      if (it.d < dist - CONFIG.despawnBehind) {
        this.release(it);
        continue;
      }
      const bob = Math.sin(time * 3 + it.phase) * 0.07;
      const s = 0.85 + 0.25 * Math.sin(time * 9 + it.phase * 3);
      this._m.makeScale(s, s, s).setPosition(it.x, it.y + bob, -it.d);
      this.mesh.setMatrixAt(it.slot, this._m);
      posA[it.slot * 3] = it.x;
      posA[it.slot * 3 + 1] = it.y + bob;
      posA[it.slot * 3 + 2] = -it.d;
      alphaA[it.slot] = 0.55;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.halo.geometry.attributes.position.needsUpdate = true;
    this.halo.geometry.attributes.aAlpha.needsUpdate = true;
    this.haloMat.uniforms.uTime.value = time;
  }

  setPointScale(s) {
    this.haloMat.uniforms.uScale.value = s;
  }
}

export class MoonPower {
  constructor(group) {
    this.group = new THREE.Group();
    group.add(this.group);
    const moon = new THREE.Color(CONFIG.palette.moon);
    // 달 구슬
    this.orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.34, 3),
      new THREE.MeshBasicMaterial({ color: moon.clone().multiplyScalar(2.2) }),
    );
    // 초승달 그림자 느낌의 안쪽 원반
    const crescent = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 24),
      new THREE.MeshBasicMaterial({ color: 0x2a3d6a }),
    );
    crescent.position.set(0.12, 0.06, 0.3);
    this.orb.add(crescent);
    this.ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.035, 8, 48),
      new THREE.MeshBasicMaterial({ color: moon.clone().multiplyScalar(1.6) }),
    );
    this.ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.025, 8, 40),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(CONFIG.palette.firefly).multiplyScalar(1.4) }),
    );
    // 바닥 빛 기둥
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.7, 4, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: moon.clone().multiplyScalar(0.5),
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    beam.position.y = 1.0;
    this.beam = beam;
    this.group.add(this.orb, this.ring, this.ring2, beam);
    this.group.visible = false;
    this.active = false;
    this.d = 0;
    this.lane = 1;
    this.y = 1;
  }

  spawn(p) {
    this.active = true;
    this.d = p.d;
    this.lane = p.lane;
    this.y = p.y;
    this.group.visible = true;
    this.group.position.set(laneX(p.lane), 0, -p.d);
  }

  hide() {
    this.active = false;
    this.group.visible = false;
  }

  update(dist, time) {
    if (!this.active) return;
    if (this.d < dist - CONFIG.despawnBehind) {
      this.hide();
      return;
    }
    const bob = Math.sin(time * 2.2) * 0.12;
    this.orb.position.y = this.y + bob;
    this.ring.position.y = this.y + bob;
    this.ring.rotation.set(time * 1.3, time * 0.9, 0);
    this.ring2.position.y = this.y + bob;
    this.ring2.rotation.set(-time * 0.8, 0, time * 1.7);
  }
}
