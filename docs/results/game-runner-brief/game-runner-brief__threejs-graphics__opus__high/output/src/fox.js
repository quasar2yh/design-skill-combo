import * as THREE from 'three';
import { PARAMS } from './params.js';

// 자체 발광 정령 재질: 프레넬 테두리 + 몸을 따라 흐르는 빛 띠 (HDR 값 → 블룸이 잡는다)
function makeSpiritMaterial(core, rim, flow = 1, tipColor = null) {
  return new THREE.ShaderMaterial({
    defines: tipColor ? { USE_TIP: '' } : {},
    uniforms: {
      uTip: { value: tipColor ? tipColor.clone() : new THREE.Color() },
      uCore: { value: core.clone() },
      uRim: { value: rim.clone() },
      uTime: { value: 0 },
      uFlow: { value: flow },
      uFlash: { value: 0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV; varying vec3 vLocal; varying float vTip;
      #ifdef USE_TIP
      attribute float aTip;
      #endif
      void main() {
        #ifdef USE_TIP
        vTip = aTip;
        #else
        vTip = 0.0;
        #endif
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vLocal = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCore, uRim, uTip; uniform float uTime, uFlow, uFlash;
      varying vec3 vN; varying vec3 vV; varying vec3 vLocal; varying float vTip;
      void main() {
        float fres = 1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        float band = 0.5 + 0.5 * sin(vLocal.z * 7.0 + vLocal.y * 4.0 + uTime * 9.0);
        band = mix(1.0, band, uFlow);
        vec3 col = uCore * (0.6 + 0.4 * band) + uRim * pow(fres, 2.4);
        col = mix(col, uTip * (0.7 + 0.3 * band) + uRim * pow(fres, 2.0) * 0.5, smoothstep(0.7, 1.0, vTip));
        col = mix(col, vec3(3.0, 1.2, 1.0), uFlash);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export const glowTexture = makeGlowTexture();

export class Fox {
  constructor() {
    const S = PARAMS.spirit;
    this.root = new THREE.Group();          // 레인/점프 위치
    this.body = new THREE.Group();          // 흔들림/자세
    this.root.add(this.body);

    this.mat = makeSpiritMaterial(S.core, S.rim);
    this.tipMat = makeSpiritMaterial(S.tailTip.clone().multiplyScalar(0.6), S.tailTip, 0.3);
    this.mats = [this.mat, this.tipMat];
    const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.05, 0.16) });

    const sph = new THREE.SphereGeometry(1, 24, 16);
    const add = (geo, mat, parent, pos, scale, rot) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos); if (scale) m.scale.copy(scale); if (rot) m.rotation.copy(rot);
      parent.add(m); return m;
    };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);

    // 몸통 + 가슴 (서로 겹쳐 하나의 덩어리로 읽힘)
    add(sph, this.mat, this.body, V(0, 0.78, 0.05), V(0.27, 0.27, 0.58));
    add(sph, this.mat, this.body, V(0, 0.84, -0.33), V(0.25, 0.29, 0.3));
    // 머리
    this.head = new THREE.Group(); this.head.position.set(0, 1.06, -0.58); this.body.add(this.head);
    add(sph, this.mat, this.head, V(0, 0, 0), V(0.2, 0.18, 0.22));
    add(sph, this.mat, this.head, V(0.11, -0.04, -0.02), V(0.1, 0.1, 0.12)); // 볼털
    add(sph, this.mat, this.head, V(-0.11, -0.04, -0.02), V(0.1, 0.1, 0.12));
    const snout = new THREE.ConeGeometry(0.1, 0.34, 14); snout.rotateX(-Math.PI / 2);
    add(snout, this.mat, this.head, V(0, -0.05, -0.27), V(1, 0.75, 1));
    add(sph, eyeMat, this.head, V(0, -0.03, -0.44), V(0.035, 0.03, 0.03)); // 코
    add(sph, eyeMat, this.head, V(0.085, 0.04, -0.17), V(0.028, 0.034, 0.02));
    add(sph, eyeMat, this.head, V(-0.085, 0.04, -0.17), V(0.028, 0.034, 0.02));
    const ear = new THREE.ConeGeometry(0.075, 0.26, 10); ear.translate(0, 0.13, 0);
    this.earL = add(ear, this.mat, this.head, V(0.1, 0.12, 0.02), V(1, 1, 0.55), new THREE.Euler(-0.15, 0, -0.32));
    this.earR = add(ear, this.mat, this.head, V(-0.1, 0.12, 0.02), V(1, 1, 0.55), new THREE.Euler(-0.15, 0, 0.32));

    // 다리: 엉덩이에서 회전하는 2관절 근사
    const legGeo = new THREE.CapsuleGeometry(0.055, 0.4, 4, 10); legGeo.translate(0, -0.25, 0);
    const pawGeo = new THREE.SphereGeometry(0.068, 12, 8);
    this.legs = [];
    const legDefs = [[0.13, -0.36, 0], [-0.13, -0.36, 0.45], [0.13, 0.33, Math.PI], [-0.13, 0.33, Math.PI + 0.45]];
    for (const [x, z, ph] of legDefs) {
      const hip = new THREE.Group(); hip.position.set(x, 0.64, z); this.body.add(hip);
      add(legGeo, this.mat, hip, V(0, 0, 0));
      const paw = add(pawGeo, this.tipMat, hip, V(0, -0.55, -0.02), V(1, 0.7, 1.3));
      this.legs.push({ hip, paw, ph, front: z < 0 });
    }

    // 꼬리: 척추 곡선을 따라 매 프레임 갱신되는 하나의 연속 튜브 (끝으로 갈수록 흰 불꽃)
    this.tailMat = makeSpiritMaterial(S.core, S.rim.clone().multiplyScalar(0.7), 1, S.tailTip);
    this.mats.push(this.tailMat);
    this.TN = 16; this.TM = 14;
    const TN = this.TN, TM = this.TM;
    const tg = new THREE.BufferGeometry();
    this.tailPos = new Float32Array(TN * TM * 3);
    this.tailNrm = new Float32Array(TN * TM * 3);
    const tip = new Float32Array(TN * TM);
    const idx = [];
    for (let i = 0; i < TN; i++) for (let j = 0; j < TM; j++) {
      tip[i * TM + j] = i / (TN - 1);
      if (i < TN - 1) {
        const a = i * TM + j, b = i * TM + (j + 1) % TM, c = (i + 1) * TM + j, d = (i + 1) * TM + (j + 1) % TM;
        idx.push(a, c, b, b, c, d);
      }
    }
    tg.setAttribute('position', new THREE.BufferAttribute(this.tailPos, 3).setUsage(THREE.DynamicDrawUsage));
    tg.setAttribute('normal', new THREE.BufferAttribute(this.tailNrm, 3).setUsage(THREE.DynamicDrawUsage));
    tg.setAttribute('aTip', new THREE.BufferAttribute(tip, 1));
    tg.setIndex(idx);
    tg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 1), 3);
    this.tailMesh = new THREE.Mesh(tg, this.tailMat);
    this.tailMesh.frustumCulled = false;
    this.body.add(this.tailMesh);
    this.spine = Array.from({ length: TN }, () => new THREE.Vector3());
    this._t = new THREE.Vector3(); this._b = new THREE.Vector3(); this._n = new THREE.Vector3();
    this._tipLocal = new THREE.Vector3();

    // 은은한 광륜
    this.aura = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture, color: new THREE.Color(0.25, 0.45, 1.0), transparent: true, opacity: 0.35,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    this.aura.scale.set(3.4, 2.6, 1); this.aura.position.set(0, 0.85, 0.1);
    this.body.add(this.aura);

    // 정령 자체의 빛: 주변 길과 장애물을 밝혀 가까운 거리의 가독성을 높임
    this.light = new THREE.PointLight(PARAMS.light.spiritLight, PARAMS.light.spiritLightIntensity, 16, 1.6);
    this.light.position.set(0, 1.3, -0.6);
    this.root.add(this.light);

    this.phase = 0;
    this.tailTip = new THREE.Vector3();
    this._v = new THREE.Vector3();
  }

  // state: { speed, airborne, vy, sliding, slideK (0..1), laneVel, time, hitFlash }
  animate(dt, st) {
    const stride = 1.9;
    this.phase += (st.speed / stride) * Math.PI * 2 * dt * (st.airborne ? 0.35 : 1);
    const ph = this.phase;
    const k = st.slideK;            // 슬라이드 정도
    const run = 1 - k;

    // 몸 자세
    const bob = st.airborne ? 0 : Math.abs(Math.sin(ph)) * 0.07 * run;
    this.body.position.y = bob - k * 0.42;
    this.body.rotation.x = st.airborne ? THREE.MathUtils.clamp(-st.vy * 0.035, -0.35, 0.35) : Math.sin(ph * 2) * 0.04 * run;
    this.body.rotation.z = THREE.MathUtils.clamp(-st.laneVel * 0.05, -0.3, 0.3);
    this.body.rotation.y = THREE.MathUtils.clamp(st.laneVel * 0.03, -0.25, 0.25);
    this.body.scale.set(1 + k * 0.08, 1 - k * 0.12, 1 + k * 0.12);
    this.head.rotation.x = Math.sin(ph * 2 + 0.6) * 0.06 * run + k * 0.25;
    this.earL.rotation.x = -0.15 - k * 0.9; this.earR.rotation.x = -0.15 - k * 0.9;

    for (const L of this.legs) {
      let a;
      if (st.airborne) a = L.front ? -0.9 : 0.9;           // 공중: 앞다리 앞으로, 뒷다리 뒤로 뻗기
      else a = Math.sin(ph + L.ph) * 0.85;
      a = THREE.MathUtils.lerp(a, L.front ? -1.35 : 1.35, k);  // 슬라이드: 납작하게 뻗음
      L.hip.rotation.x = THREE.MathUtils.lerp(L.hip.rotation.x, a, 1 - Math.exp(-dt * 30));
    }

    // 꼬리: 몸 뒤로 낮게 흐르다 끝이 살짝 들림, 레인 이동 반대로 늦게 따라옴
    const tme = st.time;
    const TN = this.TN, TM = this.TM;
    for (let i = 0; i < TN; i++) {
      const t = i / (TN - 1);
      const sway = Math.sin(tme * 3.2 - t * 2.4) * 0.3 * t * t + (-st.laneVel * 0.06) * t * t;
      const lift = st.airborne ? -0.12 * t : 0;
      const y = 0.86 - 0.1 * Math.sin(t * 2.2) + 0.42 * t * t * (1 - k * 0.6) + lift + Math.sin(ph - t * 2) * 0.035 * t;
      this.spine[i].set(sway, y - k * 0.05, 0.42 + t * 1.25);
    }
    let w = 0;
    for (let i = 0; i < TN; i++) {
      const t = i / (TN - 1);
      const P = this.spine[i];
      this._t.subVectors(this.spine[Math.min(i + 1, TN - 1)], this.spine[Math.max(i - 1, 0)]).normalize();
      this._b.crossVectors(this._t, new THREE.Vector3(1, 0, 0)).normalize();
      this._n.crossVectors(this._b, this._t);
      // 풍성한 꼬리 단면: 가운데가 가장 두껍고 끝은 뾰족, 털 결 흔들림
      const r = (0.07 + 0.17 * Math.sin(Math.pow(t, 0.8) * Math.PI)) * (1 - 0.85 * Math.pow(t, 6)) + 0.012;
      for (let j = 0; j < TM; j++) {
        const th = (j / TM) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const fluff = 1 + 0.07 * Math.sin(th * 3 + tme * 6 + t * 8) * t;
        const nx = c * this._n.x + sn * this._b.x, ny = c * this._n.y + sn * this._b.y, nz = c * this._n.z + sn * this._b.z;
        this.tailPos[w] = P.x + nx * r * fluff; this.tailPos[w + 1] = P.y + ny * r * fluff * 1.08; this.tailPos[w + 2] = P.z + nz * r * fluff;
        this.tailNrm[w] = nx; this.tailNrm[w + 1] = ny; this.tailNrm[w + 2] = nz;
        w += 3;
      }
    }
    this.tailMesh.geometry.attributes.position.needsUpdate = true;
    this.tailMesh.geometry.attributes.normal.needsUpdate = true;
    this._tipLocal.copy(this.spine[TN - 2]);
    this.tailTip.copy(this._tipLocal); this.body.localToWorld(this.tailTip);

    for (const mt of this.mats) { mt.uniforms.uTime.value = tme; mt.uniforms.uFlash.value = st.hitFlash; }
    this.aura.material.opacity = 0.13 + 0.04 * Math.sin(tme * 3);
  }

  randomBodyPoint(rng, out) {
    out.set((rng() - 0.5) * 0.4, 0.6 + rng() * 0.5, -0.6 + rng() * 1.2);
    return this.root.localToWorld(out);
  }
}
