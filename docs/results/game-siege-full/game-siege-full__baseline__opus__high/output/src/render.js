// three.js 렌더링: 장면, 지형, 블록 메시, 깃발, 투석기, 궤적, 파티클, 다리 줄
import * as THREE from 'three';
import { woodTextures, stoneTextures, glassTextures, grassTexture, rockTexture, flagTexture, softDotTexture } from './textures.js';
import { LAUNCH_LOCAL, MAX_PULL } from './sim.js';

const SUN_COLOR = new THREE.Color('#ffb35c');
const SHADOW_COLOR = new THREE.Color('#4b3a6b');

// ---------------- 파티클 ----------------
class Particles {
  constructor(scene, dotTex) {
    // 파편 조각 (작은 상자, 인스턴싱)
    this.maxChips = 700;
    const chipGeo = new THREE.BoxGeometry(1, 1, 1);
    const chipMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.0 });
    this.chips = new THREE.InstancedMesh(chipGeo, chipMat, this.maxChips);
    this.chips.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.chips.castShadow = true;
    this.chips.frustumCulled = false;
    this.chips.count = 0;
    this.chips.setColorAt(0, new THREE.Color());
    scene.add(this.chips);
    this.chipData = [];

    // 먼지(일반 블렌딩) / 불꽃(가산 블렌딩) 점 파티클
    this.dust = this._makePoints(scene, dotTex, 900, THREE.NormalBlending);
    this.glow = this._makePoints(scene, dotTex, 500, THREE.AdditiveBlending);
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._s = new THREE.Vector3();
    this._p = new THREE.Vector3();
    this._axis = new THREE.Vector3();
    this.groundAt = () => 0;
  }

  _makePoints(scene, tex, max, blending) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(max * 3);
    const col = new Float32Array(max * 3);
    const size = new Float32Array(max);
    const alpha = new Float32Array(max);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setDrawRange(0, 0);
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, scale: { value: 600 } },
      vertexShader: `
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        varying vec3 vColor; varying float vAlpha; uniform float scale;
        void main(){
          vColor = aColor; vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_PointSize = aSize * scale / max(0.1, -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D map; varying vec3 vColor; varying float vAlpha;
        void main(){
          vec4 t = texture2D(map, gl_PointCoord);
          gl_FragColor = vec4(vColor, t.a * vAlpha);
          if (gl_FragColor.a < 0.01) discard;
        }`,
      transparent: true, depthWrite: false, blending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    scene.add(pts);
    return { pts, geo, max, list: [] };
  }

  setScale(h) {
    this.dust.pts.material.uniforms.scale.value = h * 0.9;
    this.glow.pts.material.uniforms.scale.value = h * 0.9;
  }

  chip(p, v, color, size, life) {
    if (this.chipData.length >= this.maxChips) this.chipData.shift();
    this._axis.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    this.chipData.push({
      p: new THREE.Vector3(p.x, p.y, p.z), v: new THREE.Vector3(v.x, v.y, v.z),
      axis: this._axis.clone(), ang: Math.random() * 6, w: (Math.random() - 0.5) * 20,
      s: new THREE.Vector3(size * (0.6 + Math.random()), size * (0.4 + Math.random() * 0.8), size * (0.5 + Math.random() * 0.6)),
      color: new THREE.Color(color), life, max: life,
    });
  }

  puff(sys, p, v, color, size, life, grow = 1.5) {
    const s = this[sys];
    if (s.list.length >= s.max) s.list.shift();
    s.list.push({ p: new THREE.Vector3(p.x, p.y, p.z), v: new THREE.Vector3(v.x, v.y, v.z), c: new THREE.Color(color), size, life, max: life, grow, drag: sys === 'dust' ? 1.6 : 2.5, lift: sys === 'dust' ? 0.25 : -2 });
  }

  clear() {
    this.chipData.length = 0;
    this.dust.list.length = 0;
    this.glow.list.length = 0;
  }

  update(dt) {
    // 조각
    let n = 0;
    const g = -9.8;
    for (let i = this.chipData.length - 1; i >= 0; i--) {
      const c = this.chipData[i];
      c.life -= dt;
      if (c.life <= 0) { this.chipData.splice(i, 1); continue; }
      c.v.y += g * dt;
      c.p.addScaledVector(c.v, dt);
      const gy = this.groundAt(c.p.x, c.p.z) + c.s.y * 0.5;
      if (c.p.y < gy) {
        c.p.y = gy;
        c.v.y *= -0.3; c.v.x *= 0.6; c.v.z *= 0.6; c.w *= 0.6;
      }
      c.ang += c.w * dt;
    }
    for (const c of this.chipData) {
      const k = Math.min(1, c.life / Math.min(0.6, c.max));
      this._q.setFromAxisAngle(c.axis, c.ang);
      this._s.copy(c.s).multiplyScalar(k);
      this._m.compose(c.p, this._q, this._s);
      this.chips.setMatrixAt(n, this._m);
      this.chips.setColorAt(n, c.color);
      n++;
    }
    this.chips.count = n;
    this.chips.instanceMatrix.needsUpdate = true;
    if (this.chips.instanceColor) this.chips.instanceColor.needsUpdate = true;

    for (const sys of [this.dust, this.glow]) {
      const pos = sys.geo.attributes.position.array;
      const col = sys.geo.attributes.aColor.array;
      const siz = sys.geo.attributes.aSize.array;
      const alp = sys.geo.attributes.aAlpha.array;
      let k = 0;
      for (let i = sys.list.length - 1; i >= 0; i--) {
        const d = sys.list[i];
        d.life -= dt;
        if (d.life <= 0) { sys.list.splice(i, 1); continue; }
        d.v.multiplyScalar(Math.max(0, 1 - d.drag * dt));
        d.v.y += d.lift * dt;
        d.p.addScaledVector(d.v, dt);
      }
      for (const d of sys.list) {
        const t = 1 - d.life / d.max;
        pos[k * 3] = d.p.x; pos[k * 3 + 1] = d.p.y; pos[k * 3 + 2] = d.p.z;
        col[k * 3] = d.c.r; col[k * 3 + 1] = d.c.g; col[k * 3 + 2] = d.c.b;
        siz[k] = d.size * (1 + t * d.grow);
        alp[k] = Math.min(1, (1 - t) * 1.6) * (t < 0.08 ? t / 0.08 : 1);
        k++;
      }
      sys.geo.setDrawRange(0, k);
      sys.geo.attributes.position.needsUpdate = true;
      sys.geo.attributes.aColor.needsUpdate = true;
      sys.geo.attributes.aSize.needsUpdate = true;
      sys.geo.attributes.aAlpha.needsUpdate = true;
    }
  }
}

// ---------------- 투석기 ----------------
const ARM_PIVOT = new THREE.Vector3(0, 1.15, 0.35);
const ARM_LEN = 3.3;
const THETA_LOAD = THREE.MathUtils.degToRad(62);
const THETA_PULL = THREE.MathUtils.degToRad(30);
const THETA_STOP = THREE.MathUtils.degToRad(-12);

class Catapult {
  constructor(mats, stoneMats) {
    this.group = new THREE.Group();
    this.stoneMats = stoneMats;
    const wood = mats.catWood;
    const dark = mats.catDark;
    const add = (geo, mat, x, y, z, parent = this.group) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    // 바닥 틀
    for (const sx of [-0.75, 0.75]) add(new THREE.BoxGeometry(0.26, 0.26, 3.8), wood, sx, 0.6, 0.5);
    for (const z of [-1.2, 0.35, 2.2]) add(new THREE.BoxGeometry(1.76, 0.22, 0.24), wood, 0, 0.62, z);
    // 바퀴
    const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.18, 18);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const sx of [-0.98, 0.98]) for (const z of [-1.0, 1.9]) {
      add(wheelGeo, dark, sx, 0.48, z);
      add(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 8).rotateZ(Math.PI / 2), wood, sx * 1.02, 0.48, z);
    }
    // 앞쪽 A자 기둥과 멈춤 막대
    for (const sx of [-0.75, 0.75]) {
      const post = add(new THREE.BoxGeometry(0.22, 2.1, 0.22), wood, sx, 1.65, -0.35);
      post.rotation.x = -0.18;
      const brace = add(new THREE.BoxGeometry(0.16, 1.7, 0.16), wood, sx, 1.4, 0.55);
      brace.rotation.x = 0.55;
    }
    this.stopBar = add(new THREE.BoxGeometry(1.75, 0.24, 0.26), wood, 0, 2.6, -0.52);
    add(new THREE.BoxGeometry(1.2, 0.18, 0.3), mats.catPad, 0, 2.6, -0.32); // 완충 가죽
    // 비틀림 축
    add(new THREE.CylinderGeometry(0.2, 0.2, 1.7, 14).rotateZ(Math.PI / 2), dark, ARM_PIVOT.x, ARM_PIVOT.y, ARM_PIVOT.z);
    // 윈치
    add(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 12).rotateZ(Math.PI / 2), wood, 0, 0.85, 2.15);
    for (const sx of [-0.62, 0.62]) add(new THREE.BoxGeometry(0.1, 0.5, 0.1), dark, sx, 0.85, 2.15);

    // 팔
    this.arm = new THREE.Group();
    this.arm.position.copy(ARM_PIVOT);
    this.group.add(this.arm);
    const armMesh = add(new THREE.BoxGeometry(0.22, ARM_LEN, 0.24), wood, 0, ARM_LEN / 2, 0, this.arm);
    armMesh.name = 'arm';
    // 바구니
    const bucket = new THREE.Group();
    bucket.position.set(0, ARM_LEN, 0);
    this.arm.add(bucket);
    add(new THREE.BoxGeometry(0.78, 0.1, 0.78), wood, 0, 0.02, 0, bucket);
    for (const [x, z, w, d] of [[0.37, 0, 0.06, 0.78], [-0.37, 0, 0.06, 0.78], [0, 0.37, 0.78, 0.06], [0, -0.37, 0.78, 0.06]]) {
      add(new THREE.BoxGeometry(w, 0.28, d), dark, x, 0.16, z, bucket);
    }
    this.bucket = bucket;
    this.stoneMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), stoneMats.normal);
    this.stoneMesh.position.set(0, 0.36, 0);
    this.stoneMesh.castShadow = true;
    bucket.add(this.stoneMesh);
    // 잡기 영역 (보이지 않음)
    this.hit = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.position.set(0, 0.2, 0);
    bucket.add(this.hit);

    // 끈(장력 표시)
    this.ropeMat = new THREE.MeshStandardMaterial({ color: '#c9a46a', roughness: 0.9, emissive: '#000000' });
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1), this.ropeMat);
    this.rope.castShadow = true;
    this.group.add(this.rope);
    this.ropeA = new THREE.Vector3();
    this.ropeB = new THREE.Vector3(0, 0.95, 2.15);

    this.theta = THETA_LOAD;
    this.state = 'loaded'; // loaded | release | recoil | empty | reload
    this.t = 0;
    this.pull = 0;
    this.power = 0;
    this.yaw = 0;
    this.time = 0;
  }

  setStoneType(type, visible) {
    this.stoneMesh.material = this.stoneMats[type] || this.stoneMats.normal;
    this.stoneMesh.visible = visible;
  }

  setYaw(deg) {
    this.yaw = deg;
    this.group.rotation.y = THREE.MathUtils.degToRad(deg);
  }

  setPull(p) { this.pull = p; }

  release(power) {
    this.state = 'release';
    this.power = power;
    this.t = 0;
    this.stoneMesh.visible = false;
  }

  reload() {
    if (this.state === 'empty' || this.state === 'recoil') { this.state = 'reload'; this.t = 0; }
  }

  bucketWorld(target) {
    return this.bucket.getWorldPosition(target);
  }

  update(dt) {
    this.time += dt;
    this.t += dt;
    const thetaPulled = THETA_LOAD + (this.pull / MAX_PULL) * THETA_PULL;
    if (this.state === 'loaded') {
      this.theta += (thetaPulled - this.theta) * Math.min(1, dt * 18);
    } else if (this.state === 'release') {
      const speed = THREE.MathUtils.degToRad(900 + 1300 * this.power);
      this.theta -= speed * dt;
      if (this.theta <= THETA_STOP) { this.theta = THETA_STOP; this.state = 'recoil'; this.t = 0; }
    } else if (this.state === 'recoil') {
      // 멈춤 막대에 부딪혀 튕겨 오르는 반동 (감쇠 진동)
      const A = THREE.MathUtils.degToRad(10 + 16 * this.power);
      this.theta = THETA_STOP + A * Math.exp(-this.t * 6) * Math.abs(Math.sin(this.t * 17));
      if (this.t > 0.9) { this.state = 'empty'; this.t = 0; }
    } else if (this.state === 'empty') {
      this.theta = THETA_STOP;
    } else if (this.state === 'reload') {
      const k = Math.min(1, this.t / 0.9);
      const e = k * k * (3 - 2 * k);
      this.theta = THETA_STOP + (THETA_LOAD - THETA_STOP) * e;
      if (k >= 1) { this.state = 'loaded'; this.stoneMesh.visible = true; }
    }
    this.arm.rotation.x = this.theta;

    // 끈: 팔의 1/3 지점 → 뒤쪽 윈치
    const showRope = this.state === 'loaded' || (this.state === 'reload' && this.t > 0.6);
    this.rope.visible = showRope;
    if (showRope) {
      const r = 1.25;
      this.ropeA.set(0, ARM_PIVOT.y + Math.cos(this.theta) * r, ARM_PIVOT.z + Math.sin(this.theta) * r);
      const tension = this.state === 'loaded' ? this.pull / MAX_PULL : 0;
      const mid = new THREE.Vector3().addVectors(this.ropeA, this.ropeB).multiplyScalar(0.5);
      // 팽팽할수록 떨림
      const jitter = tension > 0.15 ? Math.sin(this.time * 70) * 0.012 * tension : 0;
      mid.x += jitter;
      const dir = new THREE.Vector3().subVectors(this.ropeB, this.ropeA);
      const len = dir.length();
      this.rope.position.copy(mid);
      this.rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      const rad = 0.075 - tension * 0.03;   // 팽팽해질수록 가늘어짐
      this.rope.scale.set(rad, len, rad);
      this.ropeMat.color.setRGB(0.9 + tension * 0.1, 0.76 - tension * 0.45, 0.5 - tension * 0.38);
      this.ropeMat.emissive.setRGB(tension * 0.95, tension * 0.22, 0.02);
    }
  }
}

// ---------------- 메인 렌더러 ----------------
export class World3D {
  constructor(container) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;
    this.canvas = renderer.domElement;

    const scene = new THREE.Scene();
    this.scene = scene;
    scene.fog = new THREE.Fog('#c98a78', 70, 300);
    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 900);
    this.camera.position.set(0, 8, 12);

    // 하늘
    this.sunDir = new THREE.Vector3(-0.74, 0.15, -0.66).normalize();
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color('#2e2350') }, mid: { value: new THREE.Color('#8a5a8c') },
        horizon: { value: new THREE.Color('#ffb35c') }, sunDir: { value: this.sunDir },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
      fragmentShader: `
        uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 sunDir; varying vec3 vDir;
        void main(){
          float h = vDir.y;
          vec3 c = mix(horizon, mid, smoothstep(0.0, 0.25, h));
          c = mix(c, top, smoothstep(0.22, 0.75, h));
          c = mix(c, vec3(0.42,0.3,0.45), smoothstep(0.0, -0.2, h));
          float s = max(dot(normalize(vDir), sunDir), 0.0);
          c += vec3(1.0,0.62,0.3) * pow(s, 9.0) * 0.55;
          c = mix(c, vec3(1.0,0.9,0.7), smoothstep(0.99935, 0.99965, s));
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), skyMat);
    this.sky.frustumCulled = false;
    scene.add(this.sky);

    // 유리 반사용 환경 맵 (하늘로부터)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMat));
    this.envMap = pmrem.fromScene(envScene, 0.02).texture;
    pmrem.dispose();

    // 조명: 낮게 깔린 주황 햇빛 + 보라 그림자
    const hemi = new THREE.HemisphereLight('#ffcf9e', SHADOW_COLOR, 0.85);
    scene.add(hemi);
    scene.add(new THREE.AmbientLight(SHADOW_COLOR, 0.55));
    const sun = new THREE.DirectionalLight(SUN_COLOR, 3.0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 4;
    const sc = sun.shadow.camera;
    sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 220;
    scene.add(sun);
    scene.add(sun.target);
    this.sun = sun;

    // 재질
    const wt = woodTextures(), st = stoneTextures(), gt = glassTextures();
    this.mats = {
      wood: new THREE.MeshStandardMaterial({ map: wt.map, bumpMap: wt.bump, bumpScale: 1.6, roughness: 0.82, color: '#ffffff' }),
      stone: new THREE.MeshStandardMaterial({ map: st.map, bumpMap: st.bump, bumpScale: 2.2, roughness: 0.95, color: '#ffffff' }),
      glass: new THREE.MeshStandardMaterial({
        map: gt.map, transparent: true, roughness: 0.05, metalness: 0.35, envMap: this.envMap, envMapIntensity: 1.8,
        emissive: '#2a5a6a', emissiveIntensity: 0.35, depthWrite: false, side: THREE.DoubleSide,
      }),
      catWood: new THREE.MeshStandardMaterial({ map: wt.map, bumpMap: wt.bump, bumpScale: 1.2, roughness: 0.8, color: '#d9a877' }),
      catDark: new THREE.MeshStandardMaterial({ color: '#4a3326', roughness: 0.7, metalness: 0.2 }),
      catPad: new THREE.MeshStandardMaterial({ color: '#7a3b2a', roughness: 0.9 }),
      rope: new THREE.MeshStandardMaterial({ color: '#7d5f3e', roughness: 0.95 }),
    };
    this.stoneMats = this._makeStoneMats();
    this.chipColors = { wood: ['#8a5a30', '#b07a45', '#6b4422'], stone: ['#8d8a96', '#a7a3ae', '#6a6672'], glass: ['#bfefff', '#e6fbff', '#8fd6ee'] };

    this.textures = { grass: grassTexture(), rock: rockTexture(), flag: flagTexture(), dot: softDotTexture() };
    this.particles = new Particles(scene, this.textures.dot);
    this.particles.setScale(window.innerHeight);

    this.catapult = new Catapult(this.mats, this.stoneMats);
    scene.add(this.catapult.group);

    // 궤적 점선 (앞 1/3만)
    this.trajMax = 48;
    this.traj = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#fff1c9', transparent: true, opacity: 0.95, depthWrite: false }), this.trajMax);
    this.traj.count = 0;
    this.traj.frustumCulled = false;
    scene.add(this.traj);

    // 폭발 불덩이
    this.fireballs = [];
    this.fireGeo = new THREE.SphereGeometry(1, 20, 14);
    this.flash = new THREE.PointLight('#ffb070', 0, 18, 1.6);
    scene.add(this.flash);

    this.geoCache = new Map();
    this.meshes = new Map();
    this.flagObjs = [];
    this.stageGroup = new THREE.Group();
    scene.add(this.stageGroup);
    this.entityGroup = new THREE.Group();
    scene.add(this.entityGroup);
    this._decor();

    this.raycaster = new THREE.Raycaster();
    this.time = 0;
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.particles.setScale(window.innerHeight);
  }

  _stoneTex(kind) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const g = c.getContext('2d');
    const base = kind === 'normal' ? '#77737c' : kind === 'explosive' ? '#2b2426' : '#b89a62';
    g.fillStyle = base; g.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.12)';
      g.fillRect(Math.random() * 128, Math.random() * 64, 2, 2);
    }
    const e = document.createElement('canvas');
    e.width = 128; e.height = 64;
    const ge = e.getContext('2d');
    ge.fillStyle = '#000'; ge.fillRect(0, 0, 128, 64);
    if (kind === 'explosive') {
      // 빛나는 균열
      ge.strokeStyle = '#ff7a1a'; ge.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        ge.beginPath();
        let x = Math.random() * 128, y = Math.random() * 64;
        ge.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (Math.random() - 0.5) * 30; y += (Math.random() - 0.5) * 20; ge.lineTo(x, y); }
        ge.stroke();
      }
      g.drawImage(e, 0, 0);
    } else if (kind === 'split') {
      // 세 갈래 홈
      g.strokeStyle = 'rgba(60,40,20,0.9)'; g.lineWidth = 4;
      for (const x of [21, 64, 107]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const te = new THREE.CanvasTexture(e); te.colorSpace = THREE.SRGBColorSpace;
    return { map: t, emissive: te };
  }

  _makeStoneMats() {
    const out = {};
    for (const k of ['normal', 'explosive', 'split']) {
      const t = this._stoneTex(k);
      out[k] = new THREE.MeshStandardMaterial({
        map: t.map, roughness: 0.9, metalness: k === 'explosive' ? 0.3 : 0.05,
        emissiveMap: k === 'explosive' ? t.emissive : null, emissive: k === 'explosive' ? '#ffffff' : '#000000',
        emissiveIntensity: k === 'explosive' ? 1.4 : 0,
      });
    }
    return out;
  }

  // 멀리 보이는 언덕 · 나무
  _decor() {
    const g = new THREE.Group();
    const hillMat = new THREE.MeshStandardMaterial({ color: '#6d4f6f', roughness: 1, flatShading: true });
    const rnd = (() => { let a = 99; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
    for (let i = 0; i < 18; i++) {
      const ang = -Math.PI * 0.95 + (i / 17) * Math.PI * 1.9 + (rnd() - 0.5) * 0.2;
      const r = 170 + rnd() * 90;
      const h = 14 + rnd() * 30;
      const m = new THREE.Mesh(new THREE.ConeGeometry(30 + rnd() * 35, h, 6 + Math.floor(rnd() * 3)), hillMat);
      m.position.set(Math.sin(ang) * r, h / 2 - 3, -Math.cos(ang) * r);
      m.rotation.y = rnd() * 3;
      g.add(m);
    }
    const trunk = new THREE.MeshStandardMaterial({ color: '#4a3428', roughness: 1 });
    const leaf = new THREE.MeshStandardMaterial({ color: '#5b6b3a', roughness: 1, flatShading: true });
    const tg = new THREE.ConeGeometry(1.4, 4.2, 7);
    const trg = new THREE.CylinderGeometry(0.15, 0.2, 1.4, 6);
    this.trees = [];
    for (let i = 0; i < 26; i++) {
      const side = rnd() < 0.5 ? -1 : 1;
      const x = side * (14 + rnd() * 40);
      const z = 10 - rnd() * 70;
      const t = new THREE.Group();
      const a = new THREE.Mesh(trg, trunk); a.position.y = 0.7; a.castShadow = true;
      const b = new THREE.Mesh(tg, leaf); b.position.y = 3.2; b.castShadow = true;
      const s = 0.8 + rnd() * 0.8;
      t.add(a, b); t.scale.setScalar(s);
      t.position.set(x, 0, z);
      t.userData.z = z;
      g.add(t);
      this.trees.push(t);
    }
    this.decor = g;
    this.scene.add(g);
  }

  // ---------- 스테이지 ----------
  groundAt(x, z) {
    const t = this.stage?.terrain;
    if (t && t.type === 'canyon' && z < t.nearEdge && z > t.farEdge) return t.floorY;
    return 0;
  }

  clearStage() {
    for (const m of this.meshes.values()) this.entityGroup.remove(m.mesh);
    this.meshes.clear();
    for (const f of this.flagObjs) f.group.parent?.remove(f.group);
    this.flagObjs = [];
    this.stageGroup.clear();
    this.particles.clear();
    for (const f of this.fireballs) this.scene.remove(f.mesh);
    this.fireballs = [];
    this.hangerMesh = null;
    this.cableLines = null;
  }

  setStage(stage, sim) {
    this.clearStage();
    this.stage = stage;
    this.sim = sim;
    this.particles.groundAt = (x, z) => this.groundAt(x, z);
    this._buildTerrain(stage);
    // 나무 배치: 협곡 위에는 숨김
    for (const t of this.trees) {
      const z = t.userData.z;
      t.visible = !(stage.terrain.type === 'canyon' && z < stage.terrain.nearEdge + 1 && z > stage.terrain.farEdge - 1);
    }
    for (const ent of sim.entities.values()) this.addEntity(ent);
    for (const f of sim.flags) this._makeFlag(f);
    if (sim.links.some((l) => l.kind === 'hanger')) this._buildRopes(sim);
    const c = stage.catapult;
    this.catapult.group.position.set(c.x, c.y, c.z);
    this.catapult.state = 'loaded';
    this.catapult.theta = THETA_LOAD;
    this.catapult.pull = 0;
    // 그림자 범위를 스테이지 중앙에 맞춤
    const f = stage.focus;
    const center = new THREE.Vector3(f[0] * 0.5, 0, (f[2] + c.z) * 0.55);
    this.sun.target.position.copy(center);
    this.sun.position.copy(center).addScaledVector(this.sunDir, 110);
  }

  _buildTerrain(stage) {
    const t = stage.terrain;
    const grassMat = new THREE.MeshStandardMaterial({ map: this.textures.grass, roughness: 1, color: '#e8d2a8' });
    this.textures.grass.repeat.set(70, 70);
    if (t.type === 'plain') {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), grassMat);
      g.rotation.x = -Math.PI / 2;
      g.receiveShadow = true;
      this.stageGroup.add(g);
    } else {
      const rockMat = new THREE.MeshStandardMaterial({ map: this.textures.rock, roughness: 1 });
      this.textures.rock.repeat.set(30, 2);
      const depth = -t.floorY;
      const nearLen = 400;
      const near = new THREE.Mesh(new THREE.PlaneGeometry(800, nearLen), grassMat);
      near.rotation.x = -Math.PI / 2;
      near.position.set(0, 0, t.nearEdge + nearLen / 2);
      near.receiveShadow = true;
      const far = near.clone();
      far.position.set(0, 0, t.farEdge - nearLen / 2);
      this.stageGroup.add(near, far);
      // 절벽 벽면
      const wallGeo = new THREE.PlaneGeometry(800, depth + 1, 1, 1);
      const w1 = new THREE.Mesh(wallGeo, rockMat);
      w1.position.set(0, -depth / 2 + 0.5, t.nearEdge);
      w1.rotation.y = Math.PI;
      w1.receiveShadow = true;
      const w2 = new THREE.Mesh(wallGeo, rockMat);
      w2.position.set(0, -depth / 2 + 0.5, t.farEdge);
      w2.receiveShadow = true;
      // 절벽 가장자리 바위 턱
      const lipMat = new THREE.MeshStandardMaterial({ color: '#8a6656', roughness: 1, flatShading: true });
      for (const [z, s] of [[t.nearEdge, 1], [t.farEdge, -1]]) {
        for (let i = 0; i < 18; i++) {
          const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + Math.random() * 0.9, 0), lipMat);
          let x = -30 + i * 3.4 + Math.random();
          if (Math.abs(x) < 3) x += 6 * Math.sign(x || 1);
          r.position.set(x, -0.2, z + s * (0.2 + Math.random() * 0.6));
          r.castShadow = r.receiveShadow = true;
          this.stageGroup.add(r);
        }
      }
      // 협곡 바닥 + 강
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(800, t.nearEdge - t.farEdge + 2),
        new THREE.MeshStandardMaterial({ color: '#4f3a52', roughness: 1 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, t.floorY + 0.01, (t.nearEdge + t.farEdge) / 2);
      floor.receiveShadow = true;
      const river = new THREE.Mesh(new THREE.PlaneGeometry(800, 4),
        new THREE.MeshStandardMaterial({ color: '#5a7fa8', roughness: 0.15, metalness: 0.6, envMap: this.envMap, emissive: '#2a3550' }));
      river.rotation.x = -Math.PI / 2;
      river.position.set(0, t.floorY + 0.05, (t.nearEdge + t.farEdge) / 2 + 1);
      this.stageGroup.add(w1, w2, floor, river);
    }
  }

  // 다리 줄: 케이블(튜브) + 매단 줄(인스턴스 원기둥)
  _buildRopes(sim) {
    const hangers = sim.links.filter((l) => l.kind === 'hanger');
    const geo = new THREE.CylinderGeometry(0.03, 0.03, 1, 5, 1);
    this.hangerMesh = new THREE.InstancedMesh(geo, this.mats.rope, hangers.length);
    this.hangerMesh.castShadow = true;
    this.hangerMesh.frustumCulled = false;
    this.hangerList = hangers;
    this.stageGroup.add(this.hangerMesh);
    this.cableLines = {};
    for (const side of Object.keys(sim.cables)) {
      const cable = sim.cables[side];
      const pts = [cable.tops[0], ...cable.hangers.map((h) => h.top).sort((a, b) => b.z - a.z), cable.tops[1]]
        .map((p) => new THREE.Vector3(p.x, p.y, p.z));
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.06, 6, false), this.mats.rope);
      tube.castShadow = true;
      this.stageGroup.add(tube);
      this.cableLines[side] = tube;
    }
  }

  snapCable(side) {
    const tube = this.cableLines?.[side];
    if (!tube) return;
    // 케이블 끊김: 먼지를 흩뿌리고 숨김
    const pos = tube.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 40) {
      const p = { x: pos.getX(i), y: pos.getY(i), z: pos.getZ(i) };
      this.particles.puff('dust', p, { x: (Math.random() - 0.5), y: -1, z: (Math.random() - 0.5) }, '#9a7a5a', 0.5, 1.2);
    }
    tube.visible = false;
  }

  _geometry(mat, size) {
    const key = mat + size.map((v) => v.toFixed(3)).join(',');
    let g = this.geoCache.get(key);
    if (g) return g;
    const [w, h, d] = size;
    g = new THREE.BoxGeometry(w, h, d);
    if (mat !== 'glass') {
      // 면마다 실제 크기에 맞춘 UV (나뭇결은 긴 방향을 따라감)
      const uv = g.attributes.uv;
      const faceDims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      const tile = mat === 'wood' ? 1.3 : 1.0;
      for (let f = 0; f < 6; f++) {
        const [du, dv] = faceDims[f];
        for (let k = 0; k < 4; k++) {
          const i = f * 4 + k;
          const u = uv.getX(i), v = uv.getY(i);
          if (mat === 'wood' && dv > du) uv.setXY(i, (v * dv) / tile, (u * du) / tile + f * 0.37);
          else uv.setXY(i, (u * du) / tile + f * 0.21, (v * dv) / tile);
        }
      }
      uv.needsUpdate = true;
    }
    this.geoCache.set(key, g);
    return g;
  }

  addEntity(ent) {
    let mesh;
    if (ent.kind === 'projectile') {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(ent.radius, 22, 14), this.stoneMats[ent.stoneType]);
      mesh.castShadow = true;
    } else {
      mesh = new THREE.Mesh(this._geometry(ent.mat, ent.size), this.mats[ent.mat]);
      mesh.castShadow = ent.kind !== 'shard';
      mesh.receiveShadow = ent.mat !== 'glass';
      if (ent.mat === 'glass') mesh.renderOrder = 2;
    }
    const t = ent.body.translation(), r = ent.body.rotation();
    mesh.position.set(t.x, t.y, t.z);
    mesh.quaternion.set(r.x, r.y, r.z, r.w);
    this.entityGroup.add(mesh);
    const rec = {
      ent, mesh,
      prevP: mesh.position.clone(), curP: mesh.position.clone(),
      prevQ: mesh.quaternion.clone(), curQ: mesh.quaternion.clone(),
    };
    this.meshes.set(ent.id, rec);
    return rec;
  }

  removeEntity(ent) {
    const rec = this.meshes.get(ent.id);
    if (!rec) return;
    // 깃발은 블록이 사라지면 떨어져 나옴
    for (const f of this.flagObjs) {
      if (f.entId === ent.id && f.state !== 'falling' && f.state !== 'lying') this._detachFlag(f);
    }
    this.entityGroup.remove(rec.mesh);
    if (ent.kind === 'projectile') rec.mesh.geometry.dispose();
    this.meshes.delete(ent.id);
  }

  // 물리 한 스텝이 끝날 때마다 호출: 보간용 이전/현재 변환 저장
  afterStep() {
    for (const rec of this.meshes.values()) {
      const b = rec.ent.body;
      rec.prevP.copy(rec.curP);
      rec.prevQ.copy(rec.curQ);
      if (b.isSleeping()) continue;
      const t = b.translation(), r = b.rotation();
      rec.curP.set(t.x, t.y, t.z);
      rec.curQ.set(r.x, r.y, r.z, r.w);
    }
  }

  syncMeshes(alpha) {
    const time = this.sim ? this.sim.time : 0;
    for (const rec of this.meshes.values()) {
      rec.mesh.position.lerpVectors(rec.prevP, rec.curP, alpha);
      rec.mesh.quaternion.slerpQuaternions(rec.prevQ, rec.curQ, alpha);
      const e = rec.ent;
      if (e.life !== undefined) {
        const left = e.life - (time - e.born);
        rec.mesh.scale.setScalar(Math.max(0.01, Math.min(1, left / 0.6)));
      }
    }
  }

  // ---------- 깃발 ----------
  _makeFlag(f) {
    const rec = this.meshes.get(f.entId);
    if (!rec) return;
    const group = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.5, 6), this.mats.catDark);
    pole.position.y = 0.75;
    pole.castShadow = true;
    const clothGeo = new THREE.PlaneGeometry(0.85, 0.52, 10, 5);
    clothGeo.translate(0.425, 0, 0);
    const clothMat = new THREE.MeshStandardMaterial({ map: this.textures.flag, side: THREE.DoubleSide, roughness: 0.9, emissive: '#3a0a0a' });
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.position.set(0.03, 1.22, 0);
    cloth.castShadow = true;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: '#e8c060', metalness: 0.7, roughness: 0.3 }));
    knob.position.y = 1.52;
    group.add(pole, cloth, knob);
    group.position.y = rec.ent.size[1] / 2;
    rec.mesh.add(group);
    const base = clothGeo.attributes.position.array.slice();
    this.flagObjs.push({ index: f.index, entId: f.entId, group, cloth, clothMat, base, state: 'up', vel: new THREE.Vector3(), t: 0, phase: Math.random() * 6 });
  }

  _detachFlag(f) {
    const wp = new THREE.Vector3(), wq = new THREE.Quaternion();
    f.group.getWorldPosition(wp);
    f.group.getWorldQuaternion(wq);
    this.scene.add(f.group);
    f.group.position.copy(wp);
    f.group.quaternion.copy(wq);
    f.state = 'falling';
    f.vel.set((Math.random() - 0.5) * 2, 2.5, (Math.random() - 0.5) * 2);
    f.spin = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2);
  }

  flagDown(index) {
    const f = this.flagObjs.find((o) => o.index === index);
    if (!f) return;
    f.clothMat.color.set('#7d7380');
    f.clothMat.emissive.set('#000000');
    if (f.state === 'up') {
      if (this.meshes.has(f.entId)) { f.state = 'drooping'; f.t = 0; } else this._detachFlag(f);
    }
  }

  _updateFlags(dt) {
    for (const f of this.flagObjs) {
      f.t += dt;
      // 천 펄럭임
      const pos = f.cloth.geometry.attributes.position;
      const arr = pos.array;
      const amp = f.state === 'up' ? 1 : 0.25;
      for (let i = 0; i < pos.count; i++) {
        const x = f.base[i * 3];
        const y = f.base[i * 3 + 1];
        const k = x / 0.85;
        arr[i * 3 + 2] = Math.sin(this.time * 6 + x * 7 + f.phase) * 0.07 * k * amp;
        arr[i * 3 + 1] = y - (f.state === 'up' ? 0 : k * 0.25);
      }
      pos.needsUpdate = true;
      if (f.state === 'drooping') {
        // 깃대가 블록 위에서 기울어짐
        f.group.rotation.z = Math.min(1.3, f.t * 3) * 1;
      } else if (f.state === 'falling') {
        f.vel.y -= 9.8 * dt;
        f.group.position.addScaledVector(f.vel, dt);
        f.group.rotation.z += f.spin * dt;
        const gy = this.groundAt(f.group.position.x, f.group.position.z) + 0.05;
        if (f.group.position.y <= gy) {
          f.group.position.y = gy;
          f.state = 'lying';
          f.group.rotation.set(0, Math.random() * 6, Math.PI / 2 - 0.08);
        }
      }
    }
  }

  // ---------- 효과 ----------
  breakFx(e) {
    const color = this.chipColors[e.mat];
    const n = e.mat === 'glass' ? 26 : e.mat === 'wood' ? 14 : 10;
    const size = Math.max(...e.size);
    for (let i = 0; i < n; i++) {
      const p = { x: e.pos.x + (Math.random() - 0.5) * e.size[0], y: e.pos.y + (Math.random() - 0.5) * e.size[1], z: e.pos.z + (Math.random() - 0.5) * e.size[2] };
      const sp = e.mat === 'glass' ? 5 : 3.5;
      const v = { x: e.vel.x * 0.5 + (Math.random() - 0.5) * sp, y: e.vel.y * 0.5 + Math.random() * sp, z: e.vel.z * 0.5 + (Math.random() - 0.5) * sp };
      this.particles.chip(p, v, color[i % color.length], e.mat === 'glass' ? 0.07 : 0.09, 1.4 + Math.random() * 1.6);
    }
    const dustCol = e.mat === 'wood' ? '#b08a62' : e.mat === 'stone' ? '#a49ca8' : '#d8eef5';
    const nd = e.mat === 'glass' ? 6 : 12;
    for (let i = 0; i < nd; i++) {
      this.particles.puff('dust', { x: e.pos.x + (Math.random() - 0.5) * size, y: e.pos.y + (Math.random() - 0.5) * 0.5, z: e.pos.z + (Math.random() - 0.5) * size },
        { x: (Math.random() - 0.5) * 2.5, y: Math.random() * 1.2, z: (Math.random() - 0.5) * 2.5 }, dustCol, 0.5 + Math.random() * 0.5, 1.2 + Math.random() * 1.0, 2.2);
    }
    if (e.mat === 'glass') {
      for (let i = 0; i < 10; i++) {
        this.particles.puff('glow', e.pos, { x: (Math.random() - 0.5) * 6, y: Math.random() * 5, z: (Math.random() - 0.5) * 6 }, '#bff4ff', 0.12, 0.5 + Math.random() * 0.4, 0.2);
      }
    }
  }

  landingDust(pos, strength, mat) {
    const n = Math.min(10, 2 + Math.floor(strength * 2));
    const col = mat === 'ground' ? '#a38a64' : '#b4a596';
    for (let i = 0; i < n; i++) {
      this.particles.puff('dust', { x: pos.x, y: Math.max(this.groundAt(pos.x, pos.z) + 0.1, pos.y - 0.2), z: pos.z },
        { x: (Math.random() - 0.5) * 3, y: Math.random() * 0.8, z: (Math.random() - 0.5) * 3 }, col, 0.4 + Math.random() * 0.4, 1 + Math.random(), 2);
    }
  }

  explosionFx(pos, radius) {
    const mat = new THREE.MeshBasicMaterial({ color: '#ffb35c', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const mesh = new THREE.Mesh(this.fireGeo, mat);
    mesh.position.set(pos.x, pos.y, pos.z);
    this.scene.add(mesh);
    this.fireballs.push({ mesh, t: 0, radius });
    this.flash.position.set(pos.x, pos.y + 0.5, pos.z);
    this.flash.intensity = 60;
    for (let i = 0; i < 60; i++) {
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize().multiplyScalar(6 + Math.random() * 9);
      this.particles.puff('glow', pos, d, i % 2 ? '#ffcc66' : '#ff7a2a', 0.18 + Math.random() * 0.15, 0.5 + Math.random() * 0.6, 0.3);
    }
    for (let i = 0; i < 26; i++) {
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.5, Math.random() - 0.5).normalize().multiplyScalar(2 + Math.random() * 4);
      this.particles.puff('dust', pos, d, i % 3 ? '#5a4a50' : '#7a6560', 0.9 + Math.random() * 0.8, 1.6 + Math.random() * 1.4, 2.5);
    }
  }

  splitFx(pos) {
    for (let i = 0; i < 18; i++) {
      this.particles.puff('glow', pos, { x: (Math.random() - 0.5) * 5, y: (Math.random() - 0.5) * 5, z: (Math.random() - 0.5) * 5 }, '#ffe7a8', 0.12, 0.4, 0.2);
    }
    for (let i = 0; i < 8; i++) this.particles.puff('dust', pos, { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 2 }, '#c9b48a', 0.4, 0.8, 1.5);
  }

  launchFx() {
    const p = new THREE.Vector3();
    this.catapult.stopBar.getWorldPosition(p);
    for (let i = 0; i < 8; i++) this.particles.puff('dust', p, { x: (Math.random() - 0.5) * 2, y: Math.random() * 1.5, z: (Math.random() - 0.5) * 2 }, '#b9996e', 0.35, 0.8, 2);
  }

  // ---------- 궤적 미리보기 ----------
  setTrajectory(points) {
    const m = new THREE.Matrix4();
    const n = Math.min(points.length, this.trajMax);
    for (let i = 0; i < n; i++) {
      const s = 1 - (i / Math.max(1, n)) * 0.6;
      m.makeScale(s, s, s);
      m.setPosition(points[i].x, points[i].y, points[i].z);
      this.traj.setMatrixAt(i, m);
    }
    this.traj.count = n;
    this.traj.instanceMatrix.needsUpdate = true;
  }

  // ---------- 매 프레임 ----------
  update(dt) {
    this.time += dt;
    this.catapult.update(dt);
    this.particles.update(dt);
    this._updateFlags(dt);
    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      const f = this.fireballs[i];
      f.t += dt;
      const k = f.t / 0.45;
      f.mesh.scale.setScalar(0.4 + f.radius * Math.min(1, k * 1.4) * 0.9);
      f.mesh.material.opacity = Math.max(0, 0.95 * (1 - k));
      f.mesh.material.color.setHSL(0.08 - k * 0.05, 1, 0.65 - k * 0.3);
      if (k >= 1) { this.scene.remove(f.mesh); f.mesh.material.dispose(); this.fireballs.splice(i, 1); }
    }
    this.flash.intensity *= Math.exp(-dt * 9);
    // 매단 줄 갱신
    if (this.hangerMesh && this.sim) {
      const m = new THREE.Matrix4();
      const up = new THREE.Vector3(0, 1, 0);
      const q = new THREE.Quaternion();
      const a = new THREE.Vector3(), b = new THREE.Vector3(), mid = new THREE.Vector3(), dir = new THREE.Vector3();
      const sc = new THREE.Vector3();
      let n = 0;
      for (const h of this.hangerList) {
        if (!h.alive || !this.sim.entities.has(h.a.id)) continue;
        const rec = this.meshes.get(h.a.id);
        if (!rec) continue;
        a.set(h.anchorA.x, h.anchorA.y, h.anchorA.z).applyQuaternion(rec.mesh.quaternion).add(rec.mesh.position);
        b.set(h.top.x, h.top.y, h.top.z);
        dir.subVectors(b, a);
        const len = dir.length();
        mid.addVectors(a, b).multiplyScalar(0.5);
        q.setFromUnitVectors(up, dir.normalize());
        sc.set(1, len, 1);
        m.compose(mid, q, sc);
        this.hangerMesh.setMatrixAt(n++, m);
      }
      this.hangerMesh.count = n;
      this.hangerMesh.instanceMatrix.needsUpdate = true;
    }
  }

  render() {
    this.sky.position.copy(this.camera.position);
    this.renderer.render(this.scene, this.camera);
  }

  // 화면 좌표의 마우스가 투석기를 가리키는지
  pickCatapult(ndc) {
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObject(this.catapult.group, true);
    return hits.length > 0;
  }
}

export { THETA_LOAD, LAUNCH_LOCAL };
