// 투석기 모델 + 팔 스프링 애니메이션 + 끈 장력 표현
import * as THREE from 'three';

const DEG = Math.PI / 180;
const PIVOT = new THREE.Vector3(0, 1.0, 0.35);
const BALL_DIST = 3.263; // 발사점 (0, 4.15, -0.5) 과 일치
const REST = -15.1 * DEG;
const PULL_RANGE = 95 * DEG;

/** 인스턴스 원기둥으로 그리는 밧줄(여러 개의 폴리라인) */
export class RopeMesh {
  constructor(maxSeg, radius, color) {
    const geo = new THREE.CylinderGeometry(radius, radius, 1, 5, 1, true);
    geo.translate(0, 0.5, 0);
    this.material = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
    this.mesh = new THREE.InstancedMesh(geo, this.material, maxSeg);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.max = maxSeg;
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._s = new THREE.Vector3();
    this._d = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
  }
  update(lines) {
    let n = 0;
    for (const pts of lines) {
      for (let i = 0; i < pts.length - 1 && n < this.max; i++) {
        const a = pts[i], b = pts[i + 1];
        this._d.subVectors(b, a);
        const len = this._d.length();
        if (len < 1e-4) continue;
        this._q.setFromUnitVectors(this._up, this._d.multiplyScalar(1 / len));
        this._s.set(1, len, 1);
        this._m.compose(a, this._q, this._s);
        this.mesh.setMatrixAt(n++, this._m);
      }
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export class Catapult {
  constructor(woodMat, darkWoodMat, ironMat) {
    this.root = new THREE.Group();
    this.body = new THREE.Group(); // 반동용
    this.root.add(this.body);
    const add = (geo, mat, x, y, z, parent = this.body) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    // 받침 틀
    for (const sx of [-1, 1]) add(box(0.24, 0.26, 3.5), woodMat, sx * 0.78, 0.5, 0.3);
    for (const z of [-1.25, 0.35, 1.8]) add(box(1.8, 0.2, 0.22), woodMat, 0, 0.5, z);
    // 바퀴
    const wheelGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.16, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.2, 8);
    hubGeo.rotateZ(Math.PI / 2);
    for (const sx of [-1, 1]) for (const z of [-0.95, 1.5]) {
      add(wheelGeo, darkWoodMat, sx * 0.98, 0.44, z);
      add(hubGeo, ironMat, sx * 1.02, 0.44, z);
    }
    // 앞 기둥 + 멈춤 가로대
    const slant = (x, y0, z0, y1, z1, t = 0.2) => {
      const a = new THREE.Vector3(x, y0, z0), b = new THREE.Vector3(x, y1, z1);
      const len = a.distanceTo(b);
      const m = add(box(t, len, t), woodMat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      m.rotation.x = Math.atan2(b.z - a.z, b.y - a.y);
      return m;
    };
    for (const sx of [-1, 1]) {
      slant(sx * 0.78, 0.55, -1.1, 3.05, -0.42);
      slant(sx * 0.78, 0.55, 1.55, 3.0, -0.3, 0.16);
      add(box(0.2, 0.7, 0.2), woodMat, sx * 0.78, 0.85, 0.35);
    }
    add(box(1.8, 0.22, 0.24), woodMat, 0, 3.08, -0.42);
    this.pad = add(box(0.7, 0.26, 0.18), new THREE.MeshStandardMaterial({ color: '#7a3d2c', roughness: 1 }), 0, 3.08, -0.25);
    // 굴대와 꼬인 밧줄 다발
    const axle = new THREE.CylinderGeometry(0.09, 0.09, 1.7, 10);
    axle.rotateZ(Math.PI / 2);
    add(axle, ironMat, PIVOT.x, PIVOT.y, PIVOT.z);
    const skein = new THREE.CylinderGeometry(0.22, 0.22, 1.2, 12);
    skein.rotateZ(Math.PI / 2);
    add(skein, new THREE.MeshStandardMaterial({ color: '#8c6b44', roughness: 1 }), PIVOT.x, PIVOT.y, PIVOT.z);
    // 감는 틀(윈치)
    const drum = new THREE.CylinderGeometry(0.16, 0.16, 1.3, 12);
    drum.rotateZ(Math.PI / 2);
    this.winch = add(drum, darkWoodMat, 0, 0.82, 1.8);
    const spoke = box(0.06, 0.9, 0.06);
    for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) {
      const s = add(spoke, woodMat, sx * 0.7, 0, 0, this.winch);
      s.rotation.x = k * Math.PI / 2;
    }
    // 팔
    this.arm = new THREE.Group();
    this.arm.position.copy(PIVOT);
    this.body.add(this.arm);
    add(box(0.18, 3.0, 0.22), woodMat, 0, 1.5, 0, this.arm);
    for (const y of [0.6, 1.6, 2.5]) add(box(0.22, 0.08, 0.26), ironMat, 0, y, 0, this.arm);
    // 바구니(컵)
    const cupGeo = new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    cupGeo.rotateX(Math.PI / 2); // 열린 쪽이 팔 기준 -Z
    const cupMat = darkWoodMat.clone();
    cupMat.side = THREE.DoubleSide;
    const cup = add(cupGeo, cupMat, 0, BALL_DIST, 0.18, this.arm);
    cup.scale.set(1, 1, 0.8);
    this.ballHolder = new THREE.Group();
    this.ballHolder.position.set(0, BALL_DIST, 0);
    this.arm.add(this.ballHolder);
    // 조준 손잡이 판정용 보이지 않는 상자
    this.hitProxy = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5.2, 4.4), new THREE.MeshBasicMaterial({ visible: false }));
    this.hitProxy.position.set(0, 2.4, 0.3);
    this.root.add(this.hitProxy);
    // 끈
    this.rope = new RopeMesh(24, 0.035, '#b58a52');
    this.ropeColorSlack = new THREE.Color('#b58a52');
    this.ropeColorTense = new THREE.Color('#ff5a36');

    this.angle = REST;
    this.angVel = 0;
    this.state = 'rest'; // rest | pulling | swinging
    this.yaw = 0;
    this.yawTarget = 0;
    this.pull01 = 0;
    this.recoil = 0;
    this.recoilVel = 0;
    this.time = 0;
    this.onLaunch = null;
    this.launched = false;
    this.ballMesh = null;
    this.applyPose();
  }

  setBall(mesh) {
    if (this.ballMesh) this.ballHolder.remove(this.ballMesh);
    this.ballMesh = mesh;
    if (mesh) { mesh.position.set(0, 0, 0); this.ballHolder.add(mesh); }
  }

  /** 조준 중: 당긴 정도(0..1)와 방향(도) */
  setAim(yawDeg, pull01) {
    this.state = 'pulling';
    this.yawTarget = yawDeg;
    this.pull01 = pull01;
  }

  cancel() {
    this.state = 'swinging';
    this.angVel = -2;
    this.pull01 = 0;
    this.launched = true; // 발사 없음
  }

  release(onLaunch) {
    this.state = 'swinging';
    this.onLaunch = onLaunch;
    this.launched = false;
    this.angVel = -(14 + 26 * this.pull01);
    this.releasePull = this.pull01;
    this.pull01 = 0;
  }

  update(dt) {
    this.time += dt;
    this.yaw += (this.yawTarget - this.yaw) * (1 - Math.exp(-14 * dt));
    if (this.state === 'pulling') {
      const target = REST + this.pull01 * PULL_RANGE;
      this.angle += (target - this.angle) * (1 - Math.exp(-18 * dt));
    } else if (this.state === 'swinging') {
      // 스프링: 정지 각도로 끌려가고, 멈춤대에 부딪혀 튕긴다
      const sub = 4;
      const h = dt / sub;
      for (let i = 0; i < sub; i++) {
        const k = 220, c = 5;
        this.angVel += (-(this.angle - REST) * k - this.angVel * c) * h;
        this.angle += this.angVel * h;
        if (!this.launched && this.angle <= REST + 2 * DEG) {
          this.launched = true;
          if (this.onLaunch) this.onLaunch();
          this.onLaunch = null;
          this.recoilVel = 2.5 + 3 * (this.releasePull || 0);
        }
        if (this.angle < REST - 4 * DEG) {
          this.angle = REST - 4 * DEG;
          this.angVel = Math.abs(this.angVel) * 0.42; // 멈춤대 반동
        }
      }
      if (Math.abs(this.angVel) < 0.05 && Math.abs(this.angle - REST) < 0.01) { this.state = 'rest'; this.angle = REST; }
    }
    // 몸체 반동 (감쇠 스프링)
    this.recoilVel += (-this.recoil * 90 - this.recoilVel * 9) * dt;
    this.recoil += this.recoilVel * dt;
    this.applyPose();
  }

  applyPose() {
    this.root.rotation.y = -this.yaw * DEG;
    this.arm.rotation.x = this.angle;
    this.body.position.z = this.recoil * 0.12;
    this.body.rotation.x = -this.recoil * 0.03;
    if (this.winch) this.winch.rotation.x = (this.angle - REST) * 2.2;
  }

  /** 끈: 팔 중간 → 윈치. 당길수록 팽팽 + 붉게 + 떨림 */
  updateRope() {
    const a = new THREE.Vector3(0, 1.7, 0.12);
    this.arm.localToWorld(a);
    const b = new THREE.Vector3(0, 0.98, 1.8);
    this.body.localToWorld(b);
    const d = a.distanceTo(b);
    const full = 3.25;
    const tension = this.state === 'pulling' ? Math.min(1, this.pull01 * 1.15) : 0;
    const sag = Math.sqrt(Math.max(0, full * full - d * d)) * 0.35 * (1 - tension);
    const pts = [];
    const N = 12;
    const jitter = tension > 0.6 ? (tension - 0.6) * 0.03 : 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(Math.PI * t) * sag;
      if (jitter) p.x += Math.sin(this.time * 90 + i) * jitter * Math.sin(Math.PI * t);
      pts.push(p);
    }
    this.rope.update([pts]);
    this.rope.material.color.copy(this.ropeColorSlack).lerp(this.ropeColorTense, tension * tension);
    this.rope.material.emissive?.setRGB(tension * 0.25, tension * 0.05, 0);
    this.tension = tension;
  }
}
