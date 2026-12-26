// 프리미티브로 만든 달빛 여우 정령 (외부 모델 없음). 앞쪽이 -Z.
import * as THREE from 'three';
import { PALETTE } from './config.js';

export class Fox {
  constructor() {
    this.root = new THREE.Group();
    this.squash = new THREE.Group();
    this.pose = new THREE.Group();
    this.root.add(this.squash);
    this.squash.position.y = 0;
    this.pose.scale.setScalar(1);
    this.modelScale = 1.15; // 화면에서 잘 읽히도록 모델만 살짝 키움 (충돌 박스와 무관)
    this.squash.add(this.pose);

    const fur = new THREE.MeshStandardMaterial({ color: 0xe0783c, roughness: 0.75, emissive: 0x5a2008, emissiveIntensity: 0.35 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xf4e7d2, roughness: 0.8, emissive: 0x403830, emissiveIntensity: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a1812, roughness: 0.9 });
    const eye = new THREE.MeshBasicMaterial({ color: 0x0b0b10 });
    const glow = new THREE.MeshStandardMaterial({ color: PALETTE.moon, emissive: PALETTE.moon, emissiveIntensity: 1.1, roughness: 0.4 });
    const tailFur = new THREE.MeshStandardMaterial({ color: 0xf0924e, roughness: 0.7, emissive: 0xff9a5a, emissiveIntensity: 0.4 });
    this.flashMats = [fur, cream, dark, tailFur];
    this.baseEmissive = this.flashMats.map((m) => ({ c: m.emissive.clone(), i: m.emissiveIntensity }));
    this.red = new THREE.Color(0xff2a1a);
    this.glowMat = glow;

    const add = (geo, mat, parent, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      parent.add(m);
      return m;
    };

    // 몸통
    const body = add(new THREE.CapsuleGeometry(0.25, 0.62, 4, 10), fur, this.pose, 0, 0.62, 0.02, Math.PI / 2);
    body.scale.set(1, 1, 0.92);
    add(new THREE.SphereGeometry(0.22, 10, 8), cream, this.pose, 0, 0.55, -0.32).scale.set(0.9, 1, 0.8);

    // 머리
    this.head = new THREE.Group();
    this.head.position.set(0, 0.92, -0.5);
    this.pose.add(this.head);
    add(new THREE.SphereGeometry(0.23, 12, 10), fur, this.head, 0, 0, 0).scale.set(1, 0.92, 1.05);
    add(new THREE.SphereGeometry(0.15, 10, 8), cream, this.head, 0, -0.07, -0.1).scale.set(1.1, 0.8, 1);
    add(new THREE.ConeGeometry(0.11, 0.3, 8), fur, this.head, 0, -0.04, -0.3, -Math.PI / 2);
    add(new THREE.SphereGeometry(0.04, 8, 6), dark, this.head, 0, -0.03, -0.45);
    const earGeo = new THREE.ConeGeometry(0.09, 0.26, 4);
    add(earGeo, fur, this.head, -0.12, 0.24, 0.02, -0.15, 0, 0.25);
    add(earGeo, fur, this.head, 0.12, 0.24, 0.02, -0.15, 0, -0.25);
    const tipGeo = new THREE.ConeGeometry(0.045, 0.1, 4);
    add(tipGeo, dark, this.head, -0.155, 0.35, 0.0, -0.15, 0, 0.25);
    add(tipGeo, dark, this.head, 0.155, 0.35, 0.0, -0.15, 0, -0.25);
    const eyeGeo = new THREE.SphereGeometry(0.032, 8, 6);
    add(eyeGeo, eye, this.head, -0.1, 0.05, -0.19);
    add(eyeGeo, eye, this.head, 0.1, 0.05, -0.19);

    // 다리 (엉덩이 기준 회전)
    const legGeo = new THREE.CylinderGeometry(0.055, 0.045, 0.42, 6);
    legGeo.translate(0, -0.21, 0);
    const pawGeo = new THREE.SphereGeometry(0.065, 6, 5);
    this.legs = [];
    [[-0.13, -0.34], [0.13, -0.34], [-0.13, 0.36], [0.13, 0.36]].forEach(([x, z], i) => {
      const g = new THREE.Group();
      g.position.set(x, 0.48, z);
      this.pose.add(g);
      add(legGeo, i < 2 ? fur : fur, g, 0, 0, 0);
      add(pawGeo, dark, g, 0, -0.42, -0.02);
      this.legs.push(g);
    });

    // 꼬리: 빛나는 정령 꼬리 (블룸 대상)
    this.tail = new THREE.Group();
    this.tail.position.set(0, 0.72, 0.42);
    this.pose.add(this.tail);
    const t1 = add(new THREE.CapsuleGeometry(0.15, 0.35, 4, 8), tailFur, this.tail, 0, 0.12, 0.25, Math.PI / 2 - 0.6);
    t1.scale.set(1, 1, 1);
    this.tailTip = new THREE.Group();
    this.tailTip.position.set(0, 0.28, 0.5);
    this.tail.add(this.tailTip);
    add(new THREE.CapsuleGeometry(0.17, 0.25, 4, 8), tailFur, this.tailTip, 0, 0.05, 0.1, Math.PI / 2 - 0.9);
    add(new THREE.SphereGeometry(0.12, 10, 8), glow, this.tailTip, 0, 0.17, 0.26).scale.set(1, 1.1, 1.3);

    // 가호 오라
    this.aura = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 20, 14),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(PALETTE.moon).multiplyScalar(0.55), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.aura.position.y = 0.75;
    this.aura.scale.set(0.85, 0.95, 1.15);
    this.root.add(this.aura);

    // 꼬리에서 퍼지는 은은한 빛
    this.light = new THREE.PointLight(0xffc89a, 2.2, 6, 1.6);
    this.light.position.set(0, 1.2, 1.0);
    this.root.add(this.light);

    // 둥근 그림자
    const sc = document.createElement('canvas'); sc.width = sc.height = 64;
    const g2 = sc.getContext('2d');
    const grad = g2.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(0,0,0,0.65)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g2.fillStyle = grad; g2.fillRect(0, 0, 64, 64);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 1.7),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.renderOrder = 1;

    this.phase = 0;
    this.slideBlend = 0;
    this.sy = 1; this.svy = 0; // 찌그러짐 스프링
  }

  // 점프 시작: 위로 늘어남 / 착지: 납작
  impulse(scaleY) { this.sy = scaleY; this.svy = 0; }

  setFlash(k) {
    this.flashMats.forEach((m, i) => {
      const b = this.baseEmissive[i];
      m.emissive.copy(b.c).lerp(this.red, k);
      m.emissiveIntensity = b.i + (1.6 - b.i) * k;
    });
  }

  // st: { speed, airborne, sliding, vy, y, dead }
  update(dt, st) {
    // 스프링
    const k = 260, c = 16;
    this.svy += (-(this.sy - 1) * k - this.svy * c) * dt;
    this.sy += this.svy * dt;
    const sy = THREE.MathUtils.clamp(this.sy, 0.55, 1.5);
    const sxz = 1 / Math.sqrt(sy);
    const ms = this.modelScale;
    this.squash.scale.set(sxz * ms, sy * ms, sxz * ms);

    const targetSlide = st.sliding ? 1 : 0;
    this.slideBlend += (targetSlide - this.slideBlend) * Math.min(1, dt * 22);
    const s = this.slideBlend;

    this.phase += dt * (st.speed * 0.85 + 2);
    const p = this.phase;
    if (st.airborne) {
      const tuck = st.vy > 0 ? 0.9 : 0.4;
      this.legs[0].rotation.x = this.legs[1].rotation.x = -tuck;
      this.legs[2].rotation.x = this.legs[3].rotation.x = tuck;
      this.pose.rotation.x = THREE.MathUtils.clamp(-st.vy * 0.025, -0.25, 0.25);
    } else {
      const a = 0.85 * (1 - s * 0.7);
      this.legs[0].rotation.x = Math.sin(p) * a;
      this.legs[1].rotation.x = Math.sin(p + 0.5) * a;
      this.legs[2].rotation.x = Math.sin(p + Math.PI) * a;
      this.legs[3].rotation.x = Math.sin(p + Math.PI + 0.5) * a;
      this.pose.rotation.x = s * 0.12;
    }
    // 슬라이드: 몸을 낮추고 다리를 앞뒤로 뻗음
    if (s > 0.01) {
      this.legs[0].rotation.x = THREE.MathUtils.lerp(this.legs[0].rotation.x, -1.3, s);
      this.legs[1].rotation.x = THREE.MathUtils.lerp(this.legs[1].rotation.x, -1.3, s);
      this.legs[2].rotation.x = THREE.MathUtils.lerp(this.legs[2].rotation.x, 1.3, s);
      this.legs[3].rotation.x = THREE.MathUtils.lerp(this.legs[3].rotation.x, 1.3, s);
    }
    this.pose.position.y = -s * 0.36 + (st.airborne ? 0 : Math.abs(Math.sin(p)) * 0.05 * (1 - s));
    this.pose.scale.set(1, 1 - s * 0.25, 1 + s * 0.12);
    this.head.rotation.x = Math.sin(p * 2) * 0.04 + s * 0.15;

    // 꼬리 흔들림
    this.tail.rotation.y = Math.sin(p * 0.5) * 0.35;
    this.tail.rotation.x = -0.1 + Math.sin(p) * 0.08 - s * 0.25 + (st.airborne ? -st.vy * 0.015 : 0);
    this.tailTip.rotation.y = Math.sin(p * 0.5 - 0.8) * 0.4;

    this.shadow.position.set(this.root.position.x, 0.02, 0.05);
    const h = Math.max(0, st.y);
    const ss = 1 / (1 + h * 0.6);
    this.shadow.scale.set(ss, ss, ss);
    this.shadow.material.opacity = ss;
  }
}
