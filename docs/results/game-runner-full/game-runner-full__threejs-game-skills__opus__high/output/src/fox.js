// 수호 정령 여우: 절차적 로우폴리 모델 + 절차 애니메이션(질주/점프/슬라이드), 스쿼시·스트레치, 피격 번쩍임, 가호 오라.
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { addRim } from './materials.js';

const FUR = 0xd9772f;
const CREAM = 0xf2e2c4;
const DARK = 0x2a1c17;

export class Fox {
  constructor(scene) {
    this.root = new THREE.Group();
    this.squash = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.squash);
    this.squash.scale.setScalar(1);
    this.visualScale = 1.2; // 화면에서 읽히도록 모델만 살짝 키움(충돌 박스는 그대로)
    this.squash.add(this.body);
    scene.add(this.root);

    const rim = { color: CONFIG.palette.moon, strength: 0.55, power: 2.2 };
    this.furMat = addRim(new THREE.MeshStandardMaterial({ color: FUR, roughness: 0.75, flatShading: true }), rim);
    this.creamMat = addRim(new THREE.MeshStandardMaterial({ color: CREAM, roughness: 0.8, flatShading: true }), rim);
    this.darkMat = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.8, flatShading: true });
    this.flashMats = [this.furMat, this.creamMat, this.darkMat];

    const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };

    // 몸통
    const torso = mesh(new THREE.CapsuleGeometry(0.2, 0.5, 3, 8), this.furMat, this.body, 0, 0.52, 0);
    torso.rotation.x = Math.PI / 2;
    torso.scale.set(0.92, 1, 1);
    const belly = mesh(new THREE.SphereGeometry(0.17, 8, 6), this.creamMat, this.body, 0, 0.45, -0.24);
    belly.scale.set(0.95, 1.05, 1.2);

    // 머리
    this.head = new THREE.Group();
    this.head.position.set(0, 0.7, -0.4);
    this.body.add(this.head);
    const skull = mesh(new THREE.SphereGeometry(0.17, 8, 6), this.furMat, this.head);
    skull.scale.set(1.05, 0.92, 1.1);
    const cheek = mesh(new THREE.SphereGeometry(0.12, 8, 5), this.creamMat, this.head, 0, -0.06, -0.06);
    cheek.scale.set(1.3, 0.8, 1.1);
    const snout = mesh(new THREE.ConeGeometry(0.085, 0.27, 6), this.creamMat, this.head, 0, -0.04, -0.23);
    snout.rotation.x = -Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.035, 6, 4), this.darkMat, this.head, 0, -0.03, -0.37);
    this.ears = [];
    for (const s of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(s * 0.09, 0.12, 0.02);
      this.head.add(ear);
      const e = mesh(new THREE.ConeGeometry(0.07, 0.22, 4), this.furMat, ear, 0, 0.1, 0);
      e.rotation.y = Math.PI / 4;
      mesh(new THREE.ConeGeometry(0.035, 0.08, 4), this.darkMat, ear, 0, 0.19, 0);
      ear.rotation.z = -s * 0.18;
      this.ears.push(ear);
    }
    const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(CONFIG.palette.moon).multiplyScalar(1.6) });
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.025, 6, 4), eyeMat, this.head, s * 0.085, 0.03, -0.14);

    // 다리(엉덩이/어깨 피벗)
    this.legs = [];
    const legGeo = new THREE.CylinderGeometry(0.05, 0.035, 0.4, 5);
    legGeo.translate(0, -0.2, 0);
    const pawGeo = new THREE.SphereGeometry(0.05, 6, 4);
    for (const [x, z, front] of [
      [-0.1, -0.24, true],
      [0.1, -0.24, true],
      [-0.1, 0.24, false],
      [0.1, 0.24, false],
    ]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.42, z);
      this.body.add(pivot);
      const upper = mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.16, 6), this.furMat, pivot, 0, -0.06, 0);
      upper.scale.set(1, 1, 1.1);
      mesh(legGeo, this.darkMat, pivot, 0, 0, 0);
      mesh(pawGeo, this.darkMat, pivot, 0, -0.41, -0.015);
      this.legs.push({ pivot, front, side: x < 0 ? 0 : 1 });
    }

    // 꼬리: 5마디 체인, 끝으로 갈수록 크림색 + 달빛 발광(블룸)
    this.tail = [];
    let parent = new THREE.Group();
    parent.position.set(0, 0.6, 0.36);
    this.body.add(parent);
    const radii = [0.09, 0.13, 0.15, 0.125, 0.085];
    const glow = [0, 0, 0, 0.3, 0.95];
    radii.forEach((r, i) => {
      const seg = new THREE.Group();
      seg.position.set(0, i === 0 ? 0 : 0.06, i === 0 ? 0 : 0.2);
      parent.add(seg);
      const color = new THREE.Color(FUR).lerp(new THREE.Color(CREAM), THREE.MathUtils.clamp((i - 2.6) / 1.4, 0, 1));
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.7,
        flatShading: true,
        emissive: new THREE.Color(CONFIG.palette.moon),
        emissiveIntensity: glow[i],
      });
      const m = mesh(new THREE.SphereGeometry(r, 8, 6), mat, seg, 0, 0, 0.08);
      m.scale.set(1, 1, 1.6);
      if (glow[i] === 0) this.flashMats.push(mat);
      this.tail.push({ seg, baseGlow: glow[i], mat });
      parent = seg;
    });
    this.tailTip = new THREE.Object3D();
    this.tailTip.position.set(0, 0, 0.2);
    parent.add(this.tailTip);
    this.tailLight = new THREE.PointLight(0xbcd6ff, 1.0, 5, 2);
    this.tailLight.position.set(0, 0.35, 0.95); // 꼬리 안이 아니라 뒤쪽 바닥을 비춤(꼬리 자체가 하얗게 타지 않게)
    this.root.add(this.tailLight);

    // 둥근 그림자(점프 높이 읽기용)
    const sh = document.createElement('canvas');
    sh.width = sh.height = 64;
    const g = sh.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(0,0,0,0.6)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    this.blob = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.6).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }),
    );
    this.blob.renderOrder = 1;
    scene.add(this.blob);

    // 달의 가호 오라
    this.aura = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 24, 16),
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(CONFIG.palette.moon).multiplyScalar(0.5) }, uAlpha: { value: 1 } },
        vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uAlpha; varying vec3 vN; varying vec3 vV;
          void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.2); float band = 0.75 + 0.25*sin(uTime*6.0 + vN.y*8.0);
            gl_FragColor = vec4(uColor * f * band * uAlpha, 1.0); }`,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.aura.position.y = 0.66;
    this.aura.scale.set(1, 0.85, 1.25);
    this.aura.visible = false;
    this.root.add(this.aura);

    this.reset();
  }

  reset() {
    this.phase = 0;
    this.sq = 1;
    this.sqVel = 0;
    this.flash = 0;
    this.lean = 0;
    this.slideBlend = 0;
    this.airBlend = 0;
    this.root.visible = true;
    this.aura.visible = false;
    this.setFlash(0);
  }

  onJump() {
    // 살짝 찌그러졌다가 늘어나며 튀어오름
    this.sq = 0.8;
    this.sqVel = 7;
  }

  onLand(strength = 1) {
    this.sq = 1 - 0.26 * strength;
    this.sqVel = 0;
  }

  onHit() {
    this.flash = CONFIG.hitFlashTime;
  }

  setFlash(k) {
    for (const m of this.flashMats) {
      m.emissive.setRGB(1, 0.08, 0.05);
      m.emissiveIntensity = k * 1.8;
    }
  }

  /**
   * s: { x, y, vy, speed, airborne, sliding, laneVel, blinkHidden, power, powerBlinkHidden, running }
   */
  update(dt, realDt, time, s) {
    // 스쿼시 스프링(실시간으로 진행 → 히트스톱 중에도 반응)
    const k = 330;
    const c = 17;
    this.sqVel += (-(this.sq - 1) * k - this.sqVel * c) * realDt;
    this.sq += this.sqVel * realDt;
    const sy = THREE.MathUtils.clamp(this.sq, 0.6, 1.4);
    const sxz = 1 / Math.sqrt(sy);
    const vs = this.visualScale;
    this.squash.scale.set(sxz * vs, sy * vs, sxz * vs);

    this.root.position.set(s.x, s.y, 0);
    const run = s.running ? 1 : 0;
    this.phase += dt * (s.running ? 7 + s.speed * 0.75 : 4);

    this.slideBlend += ((s.sliding ? 1 : 0) - this.slideBlend) * Math.min(1, dt * 22);
    this.airBlend += ((s.airborne ? 1 : 0) - this.airBlend) * Math.min(1, dt * 16);
    const sb = this.slideBlend;
    const ab = this.airBlend * (1 - sb);
    const gb = (1 - sb) * (1 - ab);

    const p = this.phase;
    const bob = Math.abs(Math.sin(p)) * 0.07 * gb * (0.4 + 0.6 * run);
    this.body.position.y = bob - 0.24 * sb;
    this.body.position.z = 0.1 * sb;
    // 공중: 상승 중엔 코가 위로, 하강 중엔 아래로
    const airPitch = THREE.MathUtils.clamp(-s.vy * 0.025, -0.3, 0.3);
    this.body.rotation.x = Math.sin(p) * 0.06 * gb + airPitch * ab + 0.04 * sb;
    // 차선 이동 시 몸을 기울임
    this.lean += (THREE.MathUtils.clamp(-s.laneVel * 0.035, -0.35, 0.35) - this.lean) * Math.min(1, dt * 14);
    this.body.rotation.z = this.lean;
    this.body.rotation.y = -this.lean * 0.5;

    this.head.rotation.x = -Math.sin(p) * 0.08 * gb - 0.1 * sb + airPitch * 0.4 * ab;
    this.head.position.y = 0.7 - 0.08 * sb;
    for (let i = 0; i < 2; i++) this.ears[i].rotation.x = 0.15 + 0.9 * sb + 0.25 * ab;

    for (const leg of this.legs) {
      const off = leg.front ? 0 : Math.PI;
      const sideOff = leg.side * 0.35;
      const gallop = Math.sin(p + off + sideOff) * 0.95 * (0.5 + 0.5 * run);
      const tuck = leg.front ? -0.9 : 1.0; // 점프 중 다리 접기
      const stretch = leg.front ? -1.45 : 1.45; // 슬라이드 중 앞뒤로 쭉
      leg.pivot.rotation.x = gallop * gb + tuck * ab + stretch * sb;
    }

    // 꼬리: 몸과 반대 위상으로 출렁
    this.tail.forEach((t, i) => {
      const w = Math.sin(p * 0.5 - i * 0.6) * 0.16;
      t.seg.rotation.y = w + this.lean * 0.4;
      t.seg.rotation.x = (i === 0 ? -0.55 : 0.1) + Math.sin(p + i * 0.5) * 0.06 * gb + 0.25 * ab + (i === 0 ? 0.45 * sb : 0);
      // 은은한 맥동
      if (t.baseGlow > 0.5) t.mat.emissiveIntensity = t.baseGlow * (0.88 + 0.12 * Math.sin(time * 2.4 + i));
    });
    this.tailLight.intensity = 0.9 + 0.2 * Math.sin(time * 2.4);

    // 피격 번쩍임(실시간 감소)
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - realDt);
      this.setFlash(this.flash / CONFIG.hitFlashTime);
    }

    this.root.visible = !s.blinkHidden;

    // 가호 오라
    this.aura.visible = s.power && !s.powerBlinkHidden;
    if (this.aura.visible) {
      this.aura.material.uniforms.uTime.value = time;
      const pulse = 1 + Math.sin(time * 5) * 0.04;
      this.aura.scale.set(1.2 * pulse, 1.02 * pulse, 1.5 * pulse);
    }

    // 둥근 그림자
    const h = Math.max(0, s.y);
    const bs = 1 / (1 + h * 0.6);
    this.blob.position.set(s.x, 0.03, 0.05);
    this.blob.scale.set(bs, 1, bs * (1 + 0.2 * sb));
    this.blob.material.opacity = bs;
  }

  getTailTip(v) {
    return this.tailTip.getWorldPosition(v);
  }
}
