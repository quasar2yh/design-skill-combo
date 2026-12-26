// 달빛 여우 — 기본 도형으로 조립한 저폴리 여우와 절차적 달리기/점프/슬라이드 애니메이션
import * as THREE from 'three';
import { PALETTE, glowTexture } from './gfx.js';

const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

export class Fox {
  constructor(scene) {
    this.root = new THREE.Group();
    scene.add(this.root);

    const std = (color, rough = 0.75) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
    this.mOrange = std('#e0793a');
    this.mCream = std('#f3e6d2');
    this.mDark = std('#2a1a14');
    this.mNose = std('#0d0a09', 0.4);
    this.mTailMid = std('#f0a060');
    this.mTailMid.emissive.set(PALETTE.moon); this.mTailMid.emissiveIntensity = 0.12;
    this.mTailTip = std('#f6f2ff', 0.5);
    this.mTailTip.emissive.set(PALETTE.moon); this.mTailTip.emissiveIntensity = 0.9; // 문턱값을 살짝 넘는 정도 → 은은한 블룸
    this.flashMats = [this.mOrange, this.mCream, this.mDark, this.mTailMid];

    const S = (r, w, h, d) => { const g = new THREE.SphereGeometry(r, 14, 10); g.scale(w, h, d); return g; };
    const mesh = (g, m, parent, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o;
    };

    // 스쿼시 피벗(발 기준) → 몸 그룹
    this.squash = new THREE.Group(); this.root.add(this.squash);
    this.body = new THREE.Group(); this.body.position.y = 0.6; this.squash.add(this.body);

    mesh(S(1, 0.3, 0.27, 0.6), this.mOrange, this.body);
    mesh(S(1, 0.22, 0.18, 0.46), this.mCream, this.body, 0, -0.09, -0.04);
    mesh(S(1, 0.22, 0.25, 0.26), this.mCream, this.body, 0, 0.06, -0.46);

    // 머리
    this.head = new THREE.Group(); this.head.position.set(0, 0.26, -0.66); this.body.add(this.head);
    mesh(S(1, 0.23, 0.2, 0.24), this.mOrange, this.head);
    mesh(S(1, 0.25, 0.13, 0.18), this.mCream, this.head, 0, -0.07, -0.05);
    const snout = new THREE.ConeGeometry(0.1, 0.3, 10); snout.rotateX(-Math.PI / 2);
    mesh(snout, this.mCream, this.head, 0, -0.05, -0.28);
    mesh(new THREE.SphereGeometry(0.045, 8, 6), this.mNose, this.head, 0, -0.03, -0.43);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(sx * 0.12, 0.15, 0.03); ear.rotation.z = -sx * 0.25; this.head.add(ear);
      const eg = new THREE.ConeGeometry(0.095, 0.26, 4); eg.translate(0, 0.13, 0);
      mesh(eg, this.mOrange, ear);
      const tip = new THREE.ConeGeometry(0.05, 0.1, 4); tip.translate(0, 0.23, 0);
      mesh(tip, this.mDark, ear);
      mesh(new THREE.SphereGeometry(0.03, 6, 4), this.mNose, this.head, sx * 0.1, 0.03, -0.2);
    }

    // 다리 (엉덩이 피벗)
    this.legs = [];
    const legDefs = [[-0.13, -0.4, 0], [0.13, -0.4, 0.35], [-0.13, 0.36, Math.PI], [0.13, 0.36, Math.PI + 0.35]];
    for (const [x, z, ph] of legDefs) {
      const hip = new THREE.Group(); hip.position.set(x, -0.08, z); this.body.add(hip);
      const up = new THREE.CylinderGeometry(0.07, 0.055, 0.28, 7); up.translate(0, -0.14, 0);
      mesh(up, this.mOrange, hip);
      const knee = new THREE.Group(); knee.position.y = -0.27; hip.add(knee);
      const lo = new THREE.CylinderGeometry(0.05, 0.04, 0.25, 6); lo.translate(0, -0.12, 0);
      mesh(lo, this.mDark, knee);
      mesh(S(1, 0.055, 0.035, 0.075), this.mDark, knee, 0, -0.25, -0.02);
      this.legs.push({ hip, knee, ph, front: z < 0 });
    }

    // 꼬리 (3마디 체인, 끝이 달빛으로 빛남)
    this.tail = [];
    let parent = this.body;
    const tdef = [[0.11, 0.3, this.mOrange, [0, 0.06, 0.5]], [0.16, 0.32, this.mTailMid, [0, 0.0, 0.34]], [0.12, 0.24, this.mTailTip, [0, 0.0, 0.34]]];
    tdef.forEach(([r, l, m, p], i) => {
      const g = new THREE.Group(); g.position.set(...p); parent.add(g);
      const geo = S(1, r, r, l); geo.translate(0, 0, l * 0.75);
      mesh(geo, m, g);
      g.rotation.x = i === 0 ? -0.3 : 0.12;
      this.tail.push(g); parent = g;
    });
    // 꼬리 끝 헤일로 (가산 스프라이트, 몸을 가리지 않게 작고 약하게)
    this.tailGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: PALETTE.moon, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.2 }));
    this.tailGlow.scale.setScalar(0.75);
    this.tailGlow.position.set(0, 0, 0.22);
    this.tail[2].add(this.tailGlow);

    // 꼬리 불빛이 주변 땅과 장애물을 비춘다
    this.light = new THREE.PointLight(PALETTE.moon, 3.5, 7, 1.6);
    this.light.position.set(0, 1.1, 0.9);
    this.root.add(this.light);

    // 달의 가호 오라 (프레넬 셸)
    this.auraMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: PALETTE.moon.clone() }, uAlpha: { value: 0 }, uTime: { value: 0 } },
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = -mv.xyz; vP = position; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uAlpha; uniform float uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
          float band = 0.75 + 0.25 * sin(vP.y * 9.0 - uTime * 6.0);
          gl_FragColor = vec4(uColor * 1.1 * band, f * uAlpha * 0.55);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const ag = new THREE.SphereGeometry(1, 24, 16); ag.scale(0.75, 0.72, 1.25);
    this.aura = new THREE.Mesh(ag, this.auraMat);
    this.aura.position.set(0, 0.62, 0.05);
    this.aura.visible = false;
    this.root.add(this.aura);

    this.reset();
  }

  reset() {
    this.phase = 0; this.sq = 1; this.sqV = 0;
    this.airW = 0; this.slideW = 0; this.flash = 0; this.pulse = 0;
    this.tumble = 0;
    this.root.rotation.set(0, 0, 0);
    this.root.visible = true;
    this.root.position.set(0, 0, 0);
    this.setFlash(0);
  }

  // 점프 시작: 살짝 눌렸다가 늘어남 / 착지: 눌렸다가 펴짐 (감쇠 스프링)
  onJump() { this.sq = 0.8; this.sqV = 7; }
  onLand(strength = 1) { this.sq = 1 - 0.3 * strength; this.sqV = 0; }
  onCollect() { this.pulse = 1; }

  setFlash(k) {
    for (const m of this.flashMats) {
      m.emissive.setRGB(1, 0.12, 0.08);
      m.emissiveIntensity = k * 1.4;
    }
    if (k <= 0) { this.mTailMid.emissive.set(PALETTE.moon); this.mTailMid.emissiveIntensity = 0.12; }
  }

  // st: { dt, speed, x, y, vy, air, slide, time, lean, flash, blinkHidden, aura, auraAlpha, dying }
  update(st) {
    const dt = st.dt;
    this.root.position.set(st.x, st.y, 0);

    // 스쿼시 스프링
    const k = 320, c = 19;
    this.sqV += (-k * (this.sq - 1) - c * this.sqV) * dt;
    this.sq += this.sqV * dt;
    const sy = this.sq, sxz = 1 / Math.sqrt(Math.max(0.3, sy));
    this.squash.scale.set(sxz, sy, sxz);

    this.airW = damp(this.airW, st.air ? 1 : 0, 18, dt);
    this.slideW = damp(this.slideW, st.slide ? 1 : 0, 22, dt);
    const runW = (1 - this.airW) * (1 - this.slideW);

    // 갤럽 위상: 속도에 비례
    this.phase += dt * (st.speed * 1.35 + 2);
    const ph = this.phase;

    // 몸
    const bob = Math.abs(Math.sin(ph)) * 0.07 * runW;
    this.body.position.y = 0.6 + bob - this.slideW * 0.3;
    this.body.scale.y = 1 - this.slideW * 0.25;
    this.body.scale.z = 1 + this.slideW * 0.12;
    const pitchAir = THREE.MathUtils.clamp(-st.vy * 0.03, -0.35, 0.35) * this.airW;
    this.body.rotation.x = Math.sin(ph * 2) * 0.05 * runW + pitchAir;
    this.body.rotation.z = st.lean * 0.5;
    this.root.rotation.y = -st.lean * 0.6;
    this.head.rotation.x = -Math.sin(ph * 2) * 0.05 * runW + this.slideW * 0.25 - pitchAir * 0.6;
    this.head.position.y = 0.26 - this.slideW * 0.06;

    // 다리
    for (const L of this.legs) {
      const s = Math.sin(ph + L.ph);
      const run = s * 0.9;
      const air = L.front ? -1.0 : 1.0;          // 점프: 앞다리 앞으로, 뒷다리 뒤로 쭉
      const slide = L.front ? -1.35 : 1.35;
      L.hip.rotation.x = run * runW + air * this.airW * (1 - this.slideW) + slide * this.slideW;
      const kneeRun = (L.front ? Math.max(0, -s) : Math.max(0, s)) * 0.9;
      L.knee.rotation.x = (L.front ? 1 : -1) * (kneeRun * runW + 0.5 * this.airW * (1 - this.slideW));
    }

    // 꼬리: 위상 지연 흔들림, 슬라이드 때 납작하게
    const t = st.time;
    this.tail[0].rotation.x = -0.3 + this.slideW * 0.3 + this.airW * 0.2 + Math.sin(ph * 2) * 0.06 * runW;
    this.tail[0].rotation.y = Math.sin(t * 5.2) * 0.22 + st.lean * 0.8;
    this.tail[1].rotation.y = Math.sin(t * 5.2 - 0.8) * 0.25;
    this.tail[1].rotation.x = 0.12 - this.slideW * 0.1;
    this.tail[2].rotation.y = Math.sin(t * 5.2 - 1.6) * 0.3;
    this.tail[2].rotation.x = 0.15;

    // 꼬리 빛: 기본 은은 + 반딧불 수집 순간 펄스
    this.pulse = Math.max(0, this.pulse - dt * 2.5);
    const glow = 0.9 + this.pulse * 1.8 + Math.sin(t * 2.3) * 0.1;
    this.mTailTip.emissiveIntensity = glow;
    this.tailGlow.material.opacity = 0.18 + this.pulse * 0.3;
    this.light.intensity = (st.aura ? 6 : 3.5) + this.pulse * 3;
    this.light.color.copy(PALETTE.moon);

    // 피격 붉은 번쩍임
    if (st.flash > 0 || this.flash > 0) this.setFlash(st.flash);
    this.flash = st.flash;

    // 무적 깜빡임
    this.root.visible = !st.blinkHidden;

    // 오라
    this.aura.visible = st.aura;
    this.auraMat.uniforms.uAlpha.value = st.auraAlpha;
    this.auraMat.uniforms.uTime.value = t;
    this.aura.scale.y = 1 - this.slideW * 0.35;
    this.aura.position.y = 0.62 - this.slideW * 0.25;

    // 쓰러짐
    if (st.dying) {
      this.tumble += dt;
      this.root.rotation.z = Math.min(1.4, this.tumble * 4) * (st.x >= 0 ? 1 : -1);
      this.root.position.y = st.y + Math.max(0, Math.sin(Math.min(1, this.tumble * 3) * Math.PI) * 0.5);
    }
  }
}
