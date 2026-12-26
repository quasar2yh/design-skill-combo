// 달빛 숲 배경: 하늘·달·별, 재사용 길 조각(오브젝트 풀), 인스턴싱된 나무·덤불·버섯·풀, 숲 반딧불
import * as THREE from 'three';
import { PALETTE, addRim, paint, merge, glowTexture, pointsMaterial, hash3 } from './gfx.js';
import { CFG } from './config.js';
import { makeRng } from './rng.js';

export const PATH_HALF = 4.3;            // 길 반 폭 (3차선 × 2.5m + 여유)
const SEG_LEN = 17;                      // 길 조각 길이
const SEG_COUNT = 7;                     // 7 × 17m = 119m (뒤 12m ~ 앞 107m)
const SPAN = SEG_LEN * SEG_COUNT;
const BEHIND = 12;

// 달 방향 (앞쪽 왼편 위) — 디스크와 방향광이 같은 방향을 공유한다.
export const MOON_DIR = new THREE.Vector3(-0.22, 0.36, -1).normalize();

function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  return t;
}

// 세로(진행 방향)로 이음매 없이 반복되도록 y를 감싸 그린다.
function wrapDraw(g, h, y, fn) { fn(y); if (y < 40) fn(y + h); if (y > h - 40) fn(y - h); }

function pathTexture() {
  const r = makeRng(77);
  return canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#5b4a3b'; g.fillRect(0, 0, w, h);
    // 흙 얼룩
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, rad = 6 + r() * 28;
      const l = 30 + r() * 22;
      g.fillStyle = `hsla(${26 + r() * 10}, ${22 + r() * 12}%, ${l}%, ${0.08 + r() * 0.12})`;
      wrapDraw(g, h, y, (yy) => { g.beginPath(); g.ellipse(x, yy, rad, rad * (0.6 + r() * 0.6), r() * 3, 0, 7); g.fill(); });
    }
    // 차선 중앙의 다져진 발자국 길 (차선을 은근히 읽히게)
    for (const lx of [-2.5, 0, 2.5]) {
      const cx = (lx / (PATH_HALF * 2) + 0.5) * w;
      const gr = g.createLinearGradient(cx - 46, 0, cx + 46, 0);
      gr.addColorStop(0, 'rgba(190,165,130,0)'); gr.addColorStop(0.5, 'rgba(200,176,140,0.22)'); gr.addColorStop(1, 'rgba(190,165,130,0)');
      g.fillStyle = gr; g.fillRect(cx - 46, 0, 92, h);
    }
    // 차선 경계의 잔돌
    for (const bx of [-1.25, 1.25]) {
      const cx = (bx / (PATH_HALF * 2) + 0.5) * w;
      for (let i = 0; i < 70; i++) {
        const y = r() * h, x = cx + (r() - 0.5) * 20, rad = 2 + r() * 4;
        g.fillStyle = `rgba(${150 + r() * 50},${150 + r() * 40},${150 + r() * 40},${0.35 + r() * 0.3})`;
        wrapDraw(g, h, y, (yy) => { g.beginPath(); g.ellipse(x, yy, rad, rad * 0.7, r() * 3, 0, 7); g.fill(); });
      }
    }
    // 낙엽 · 잔가지
    for (let i = 0; i < 240; i++) {
      const x = r() * w, y = r() * h;
      g.fillStyle = `hsla(${20 + r() * 30}, 40%, ${18 + r() * 16}%, 0.6)`;
      wrapDraw(g, h, y, (yy) => { g.beginPath(); g.ellipse(x, yy, 4 + r() * 4, 2 + r() * 2, r() * 3, 0, 7); g.fill(); });
    }
    // 가장자리 이끼로 번짐
    const eg = g.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(22,44,34,1)'); eg.addColorStop(0.07, 'rgba(30,52,38,0.55)'); eg.addColorStop(0.14, 'rgba(30,52,38,0)');
    eg.addColorStop(0.86, 'rgba(30,52,38,0)'); eg.addColorStop(0.93, 'rgba(30,52,38,0.55)'); eg.addColorStop(1, 'rgba(22,44,34,1)');
    g.fillStyle = eg; g.fillRect(0, 0, w, h);
  }, [1, 1]);
}

function mossTexture() {
  const r = makeRng(91);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#1c3328'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = r() * w, y = r() * h, rad = 4 + r() * 20;
      g.fillStyle = `hsla(${120 + r() * 50}, ${20 + r() * 25}%, ${10 + r() * 16}%, ${0.15 + r() * 0.2})`;
      for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) {
        if ((ox && Math.abs(x + ox - w / 2) > w / 2 + rad) || (oy && Math.abs(y + oy - h / 2) > h / 2 + rad)) continue;
        g.beginPath(); g.arc(x + ox, y + oy, rad, 0, 7); g.fill();
      }
    }
  }, [36 / 8.5, 2]);
}

function moonTexture() {
  const r = makeRng(5);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.92, '#e7f0ff'); gr.addColorStop(0.985, '#c9dcfa'); gr.addColorStop(1, 'rgba(200,220,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 26; i++) {
    const x = 40 + r() * 176, y = 40 + r() * 176, rad = 6 + r() * 26;
    g.fillStyle = `rgba(120,140,180,${0.08 + r() * 0.12})`; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── 나무 지오메트리 ─────────────────────────────────────────
function pineGeometry() {
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.16, 0.26, 3.2, 6); trunk.translate(0, 1.6, 0);
  parts.push(paint(trunk, (c, p) => c.set('#2b1f18').multiplyScalar(0.8 + 0.2 * (p.y / 3.2))));
  const tiers = [[1.7, 2.8, 2.7], [1.35, 2.5, 4.1], [1.0, 2.2, 5.4], [0.62, 1.8, 6.6]];
  const dark = new THREE.Color('#0d201c'), lit = new THREE.Color('#2f5552');
  tiers.forEach(([rad, h, y], ti) => {
    const cone = new THREE.ConeGeometry(rad, h, 8, 1); cone.translate(0, y, 0);
    parts.push(paint(cone, (c, p, n) => {
      const up = Math.max(0, n.y) * 0.6 + (p.y - (y - h / 2)) / h * 0.25 + ti * 0.05;
      c.copy(dark).lerp(lit, Math.min(1, up));
    }));
  });
  return merge(parts);
}

function broadGeometry() {
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.18, 0.32, 3.6, 6); trunk.translate(0, 1.8, 0);
  parts.push(paint(trunk, (c) => c.set('#30241b')));
  const dark = new THREE.Color('#10261e'), lit = new THREE.Color('#355a49');
  const blobs = [[0, 4.6, 0, 1.7], [0.9, 4.0, 0.3, 1.2], [-0.9, 4.1, -0.2, 1.25], [0.2, 5.6, -0.3, 1.2], [-0.4, 3.6, 0.7, 1.0]];
  blobs.forEach(([x, y, z, s], i) => {
    const b = new THREE.IcosahedronGeometry(s, 0); b.translate(x, y, z);
    parts.push(paint(b, (c, p, n) => c.copy(dark).lerp(lit, Math.max(0, n.y) * 0.75 + i * 0.03)));
  });
  return merge(parts);
}

function bushGeometry() {
  const parts = [];
  const dark = new THREE.Color('#0f241c'), lit = new THREE.Color('#2e5243');
  [[0, 0.45, 0, 0.6], [0.5, 0.35, 0.15, 0.45], [-0.45, 0.32, -0.1, 0.42]].forEach(([x, y, z, s]) => {
    const b = new THREE.IcosahedronGeometry(s, 1); b.scale(1, 0.8, 1); b.translate(x, y, z);
    parts.push(paint(b, (c, p, n) => c.copy(dark).lerp(lit, Math.max(0, n.y) * 0.8)));
  });
  return merge(parts);
}

function grassGeometry() {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const h = 0.35 + hash3(i, 1, 2) * 0.35;
    const b = new THREE.ConeGeometry(0.05, h, 3); b.translate(0, h / 2, 0);
    b.rotateZ((hash3(i, 3, 1) - 0.5) * 0.7); b.rotateX((hash3(i, 5, 2) - 0.5) * 0.5);
    b.translate((hash3(i, 7, 7) - 0.5) * 0.35, 0, (hash3(i, 2, 9) - 0.5) * 0.35);
    parts.push(paint(b, (c, p) => c.set('#16302a').lerp(new THREE.Color('#4f7a62'), Math.min(1, p.y / 0.6))));
  }
  return merge(parts);
}

function mushroomGeometry() {
  const parts = [];
  const stem = new THREE.CylinderGeometry(0.035, 0.05, 0.22, 6); stem.translate(0, 0.11, 0);
  parts.push(paint(stem, (c) => c.set('#9fd8cf').multiplyScalar(0.5)));
  const cap = new THREE.SphereGeometry(0.11, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2); cap.scale(1, 0.6, 1); cap.translate(0, 0.21, 0);
  parts.push(paint(cap, (c) => c.set('#7ff0dc')));
  const s2 = stem.clone(); s2.scale(0.7, 0.7, 0.7); s2.translate(0.14, 0, 0.05);
  parts.push(paint(s2, (c) => c.set('#9fd8cf').multiplyScalar(0.5)));
  const c2 = cap.clone(); c2.scale(0.7, 0.7, 0.7); c2.translate(0.14, 0, 0.05);
  parts.push(paint(c2, (c) => c.set('#7ff0dc')));
  return merge(parts);
}

// 진행 방향으로 순환하는 인스턴스 장식 (오브젝트 풀 + 인스턴싱)
class Scroller {
  constructor(mesh, count, place) {
    this.mesh = mesh; this.place = place; this.items = [];
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
    this.p = new THREE.Vector3(); this.sc = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const it = { s: -BEHIND + (SPAN * (i + Math.random() * 0.9)) / count };
      place(it, i);
      this.items.push(it);
      if (it.color && mesh.instanceColor !== undefined) mesh.setColorAt(i, it.color);
    }
    mesh.count = count;
    mesh.frustumCulled = false;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  update(dist) {
    const { m, q, e, p, sc } = this;
    let recolor = false;
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.s < dist - BEHIND) {
        it.s += SPAN; this.place(it, i);
        if (it.color) { this.mesh.setColorAt(i, it.color); recolor = true; }
      }
      p.set(it.x, it.y || 0, -(it.s - dist));
      e.set(it.rx || 0, it.ry || 0, it.rz || 0); q.setFromEuler(e);
      sc.set(it.sx, it.sy, it.sz);
      m.compose(p, q, sc);
      this.mesh.setMatrixAt(i, m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (recolor && this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

export class World {
  constructor(scene, renderer) {
    this.scene = scene;
    this.dist = 0;          // 배경 전용 거리 (재시작해도 끊기지 않게 게임 거리와 분리)
    this.time = 0;
    const r = makeRng(1234);

    scene.background = PALETTE.night.clone();
    scene.fog = new THREE.Fog(PALETTE.night.clone(), CFG.fogNear, CFG.fogFar);

    // ── 조명: 달빛(방향광, 달 방향과 일치) + 하늘/숲 반구광 ──
    this.hemi = new THREE.HemisphereLight('#6f8fc8', '#0f1d1a', 1.25);
    scene.add(this.hemi);
    this.moonLight = new THREE.DirectionalLight(PALETTE.moon, 1.7);
    this.moonLight.position.copy(MOON_DIR).multiplyScalar(40).add(new THREE.Vector3(0, 0, -12));
    this.moonLight.target.position.set(0, 0, -12);
    this.moonLight.castShadow = true;
    const sc = this.moonLight.shadow.camera;
    // 빛이 낮게(약 19°) 앞에서 들어오므로 길 방향 길이는 대부분 깊이 축에 놓인다.
    sc.left = -9; sc.right = 9; sc.top = 12; sc.bottom = -12; sc.near = 10; sc.far = 75;
    this.moonLight.shadow.mapSize.set(1024, 1024);
    this.moonLight.shadow.bias = -0.0006;
    this.moonLight.shadow.normalBias = 0.03;
    scene.add(this.moonLight, this.moonLight.target);

    // ── 하늘 돔 ──
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        uHorizon: { value: PALETTE.night.clone() },
        uZenith: { value: new THREE.Color('#070d1f') },
        uMoon: { value: PALETTE.moon.clone() },
        uMoonDir: { value: MOON_DIR },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
      fragmentShader: `uniform vec3 uHorizon; uniform vec3 uZenith; uniform vec3 uMoon; uniform vec3 uMoonDir; varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uZenith, pow(h, 0.55));
          float m = max(dot(d, uMoonDir), 0.0);
          col += uMoon * (pow(m, 90.0) * 0.22 + pow(m, 12.0) * 0.05);   // 달무리: 좁고 약하게(블룸과 이중 계산 방지)
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat);
    this.sky.renderOrder = -10;
    scene.add(this.sky);

    // 별
    const starN = 500, sp = new Float32Array(starN * 3), scol = new Float32Array(starN * 3), ssz = new Float32Array(starN), sal = new Float32Array(starN);
    for (let i = 0; i < starN; i++) {
      const u = r(), v = r() * 0.9 + 0.08;
      const th = u * Math.PI * 2, y = v, rr = Math.sqrt(1 - y * y);
      sp[i * 3] = Math.cos(th) * rr * 380; sp[i * 3 + 1] = y * 380; sp[i * 3 + 2] = Math.sin(th) * rr * 380;
      const b = 0.4 + r() * 0.9;
      scol[i * 3] = 0.8 * b; scol[i * 3 + 1] = 0.88 * b; scol[i * 3 + 2] = 1.0 * b;
      ssz[i] = 1.2 + r() * 1.8; sal[i] = 0.5 + r() * 0.5;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    sg.setAttribute('aColor', new THREE.BufferAttribute(scol, 3));
    sg.setAttribute('aSize', new THREE.BufferAttribute(ssz, 1));
    sg.setAttribute('aAlpha', new THREE.BufferAttribute(sal, 1));
    this.starMat = pointsMaterial(true);
    this.starMat.fog = false;
    this.stars = new THREE.Points(sg, this.starMat);
    this.stars.frustumCulled = false; this.stars.renderOrder = -9;
    scene.add(this.stars);

    // 달 (HDR → 은은한 블룸)
    const moonMat = new THREE.MeshBasicMaterial({ map: moonTexture(), transparent: true, fog: false, depthWrite: false });
    moonMat.color.setScalar(1.9);
    this.moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), moonMat);
    this.moon.scale.setScalar(26); this.moon.renderOrder = -8;
    scene.add(this.moon);

    // ── 길 조각 풀 ──
    const pathTex = pathTexture();
    pathTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const mossTex = mossTexture();
    mossTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const pathMat = new THREE.MeshLambertMaterial({ map: pathTex });
    const sideMat = new THREE.MeshLambertMaterial({ map: mossTex });
    const pathGeo = new THREE.PlaneGeometry(PATH_HALF * 2, SEG_LEN, 1, 1).rotateX(-Math.PI / 2);
    const sideGeo = new THREE.PlaneGeometry(36, SEG_LEN, 1, 1).rotateX(-Math.PI / 2);
    this.segments = [];
    for (let i = 0; i < SEG_COUNT; i++) {
      const g = new THREE.Group();
      const p = new THREE.Mesh(pathGeo, pathMat); p.receiveShadow = true;
      const L = new THREE.Mesh(sideGeo, sideMat); L.position.set(-(PATH_HALF + 18), -0.02, 0); L.receiveShadow = true;
      const R = new THREE.Mesh(sideGeo, sideMat); R.position.set(PATH_HALF + 18, -0.02, 0); R.receiveShadow = true;
      g.add(p, L, R);
      g.userData.s = -BEHIND + SEG_LEN * (i + 0.5);
      scene.add(g);
      this.segments.push(g);
    }

    // ── 인스턴싱 장식 ──
    const treeMat = addRim(new THREE.MeshLambertMaterial({ vertexColors: true }), { strength: 0.16, power: 3, top: 0.8 });
    const side = () => (r() < 0.5 ? -1 : 1);
    const pine = new THREE.InstancedMesh(pineGeometry(), treeMat, 150);
    this.pines = new Scroller(pine, 150, (it) => {
      const near = r() < 0.45;
      it.x = side() * (near ? 6.2 + r() * 3 : 9 + r() * 22);
      const s = 0.8 + r() * 0.8; it.sx = s; it.sy = s * (0.9 + r() * 0.5); it.sz = s; it.ry = r() * 6.28;
      it.color = new THREE.Color().setHSL(0.45 + r() * 0.06, 0.2, 0.42 + r() * 0.25);
    });
    const broad = new THREE.InstancedMesh(broadGeometry(), treeMat, 60);
    this.broads = new Scroller(broad, 60, (it) => {
      it.x = side() * (7 + r() * 20);
      const s = 0.9 + r() * 0.6; it.sx = s; it.sy = s; it.sz = s; it.ry = r() * 6.28;
      it.color = new THREE.Color().setHSL(0.38 + r() * 0.08, 0.25, 0.45 + r() * 0.2);
    });
    const bushMat = addRim(new THREE.MeshLambertMaterial({ vertexColors: true }), { strength: 0.12, power: 3 });
    const bush = new THREE.InstancedMesh(bushGeometry(), bushMat, 90);
    this.bushes = new Scroller(bush, 90, (it) => {
      it.x = side() * (PATH_HALF + 0.6 + r() * 4);
      const s = 0.6 + r() * 0.8; it.sx = s * (1 + r() * 0.5); it.sy = s; it.sz = s; it.ry = r() * 6.28;
    });
    const grass = new THREE.InstancedMesh(grassGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), 220);
    this.grass = new Scroller(grass, 220, (it) => {
      it.x = side() * (PATH_HALF - 0.25 + r() * 2.2);
      const s = 0.8 + r() * 0.9; it.sx = s; it.sy = s; it.sz = s; it.ry = r() * 6.28;
    });
    const mushMat = new THREE.MeshBasicMaterial({ vertexColors: true });
    mushMat.color.setScalar(1.15);
    const mush = new THREE.InstancedMesh(mushroomGeometry(), mushMat, 40);
    this.mush = new Scroller(mush, 40, (it) => {
      it.x = side() * (PATH_HALF + 0.3 + r() * 2.5);
      const s = 0.8 + r() * 0.9; it.sx = s; it.sy = s; it.sz = s; it.ry = r() * 6.28;
    });
    for (const m of [pine, broad, bush, grass, mush]) scene.add(m);
    pine.castShadow = false;

    // ── 숲 속을 떠다니는 반딧불 (장식) ──
    const N = 160;
    this.motes = [];
    const mp = new Float32Array(N * 3), mc = new Float32Array(N * 3), ms = new Float32Array(N), ma = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      this.motes.push({ s: -BEHIND + r() * SPAN, x: side() * (PATH_HALF + 1 + r() * 18), y: 0.4 + r() * 4, ph: r() * 100, sp: 0.5 + r() * 1.5 });
      ms[i] = 0.12 + r() * 0.1;
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3).setUsage(THREE.DynamicDrawUsage));
    mg.setAttribute('aColor', new THREE.BufferAttribute(mc, 3).setUsage(THREE.DynamicDrawUsage));
    mg.setAttribute('aSize', new THREE.BufferAttribute(ms, 1));
    mg.setAttribute('aAlpha', new THREE.BufferAttribute(ma, 1).setUsage(THREE.DynamicDrawUsage));
    this.moteMat = pointsMaterial(true);
    this.motePoints = new THREE.Points(mg, this.moteMat);
    this.motePoints.frustumCulled = false;
    scene.add(this.motePoints);
    this.rng = r;
    this.update(0, 0, new THREE.Vector3(0, 3, 6));
  }

  setPointScale(s) { this.starMat.uniforms.uScale.value = s; this.moteMat.uniforms.uScale.value = s; }

  update(dt, scroll, camPos) {
    this.dist += scroll;
    this.time += dt;
    const d = this.dist;
    for (const g of this.segments) {
      if (g.userData.s < d - BEHIND - SEG_LEN / 2) g.userData.s += SPAN;
      g.position.z = -(g.userData.s - d);
    }
    this.pines.update(d); this.broads.update(d); this.bushes.update(d); this.grass.update(d); this.mush.update(d);

    this.sky.position.copy(camPos);
    this.stars.position.copy(camPos);
    this.moon.position.copy(camPos).addScaledVector(MOON_DIR, 360);
    this.moon.lookAt(camPos);

    // 숲 반딧불: 천천히 떠다니며 깜빡이고, 안개 거리만큼 어두워진다 (가산 합성이라 수동 안개)
    const g = this.motePoints.geometry.attributes;
    const fc = PALETTE.firefly;
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      if (m.s < d - BEHIND) { m.s += SPAN; m.x = (this.rng() < 0.5 ? -1 : 1) * (PATH_HALF + 1 + this.rng() * 18); }
      const t = this.time * m.sp + m.ph;
      const z = -(m.s - d) + Math.sin(t * 0.7) * 0.6;
      g.position.array[i * 3] = m.x + Math.sin(t) * 0.5;
      g.position.array[i * 3 + 1] = m.y + Math.sin(t * 1.3) * 0.35;
      g.position.array[i * 3 + 2] = z;
      const dz = Math.hypot(m.x - camPos.x, z - camPos.z);
      const fog = 1 - THREE.MathUtils.smoothstep(dz, CFG.fogNear, CFG.fogFar);
      const flick = Math.max(0, Math.sin(t * 2.1) * 0.5 + 0.5);
      const k = 1.6 * fog * (0.25 + 0.75 * flick * flick);
      g.aColor.array[i * 3] = fc.r * k; g.aColor.array[i * 3 + 1] = fc.g * k; g.aColor.array[i * 3 + 2] = fc.b * k;
      g.aAlpha.array[i] = 1;
    }
    g.position.needsUpdate = true; g.aColor.needsUpdate = true; g.aAlpha.needsUpdate = true;
  }
}
