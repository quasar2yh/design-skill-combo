// 결 버즈 2 — 20초 제품 광고 (three.js r188, WebGLRenderer)
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const DURATION = 20;
const query = new URLSearchParams(location.search);
// ?t=12.5 freezes the film at that second (handy for checking a single frame)
const FIXED_T = query.has("t") ? parseFloat(query.get("t")) : null;

/* ------------------------------------------------------------------ helpers */
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const easeInOut = (k) => -(Math.cos(Math.PI * clamp01(k)) - 1) / 2;
const easeOutCubic = (k) => 1 - Math.pow(1 - clamp01(k), 3);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k, out = new THREE.Vector3()) => out.copy(a).lerp(b, k);

/* ----------------------------------------------------------------- renderer */
const stage = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.localClippingEnabled = true;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const BG = new THREE.Color("#050506");
scene.fog = new THREE.Fog(BG, 12, 34);

const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.05, 200);
scene.add(camera); // camera children (opening light line) must be in the scene graph

/* --------------------------------------------------------- studio environment */
// A black room with a few softbox strips, prefiltered once — gives long, clean
// highlights on the glossy shells instead of a generic room reflection.
function buildStudioEnvironment() {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x000000);
  const strip = (w, h, intensity, hex, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  strip(1.1, 9, 5.5, 0xffffff, [-5.5, 1, 2.5]);
  strip(0.8, 9, 4.0, 0xfff1df, [5.5, 0.5, 1.5]);
  strip(9, 2.4, 2.6, 0xffffff, [0, 6, 0.01]);
  strip(7, 0.5, 2.2, 0xffd9a8, [0, 0.4, -6]);
  strip(2.5, 2.5, 0.6, 0xbfd0ff, [-3, -2, -5]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.025).texture;
  pmrem.dispose();
  return tex;
}
scene.environment = buildStudioEnvironment();
scene.environmentIntensity = 0;

/* ----------------------------------------------------------------- backdrop */
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(80, 48, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uBase: { value: BG.clone() },
      uTop: { value: new THREE.Color("#020203") },
      uGlow: { value: new THREE.Color("#2a2219") },
      uGlowAmt: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase; uniform vec3 uTop; uniform vec3 uGlow; uniform float uGlowAmt;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        vec3 c = mix(uBase, uTop, smoothstep(0.0, 0.6, d.y));
        float g = pow(max(dot(d, normalize(vec3(0.15, 0.12, -1.0))), 0.0), 5.0);
        c += uGlow * g * uGlowAmt;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }),
);
sky.renderOrder = -1;
scene.add(sky);

// floor that dissolves radially into the backdrop, so there is no horizon line
const floorAlpha = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "#fff"); gr.addColorStop(0.35, "#bbb"); gr.addColorStop(1, "#000");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(9, 96),
  new THREE.MeshStandardMaterial({ color: "#0a0a0b", roughness: 0.55, metalness: 0, alphaMap: floorAlpha, transparent: true, depthWrite: false }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.32;
floor.receiveShadow = true;
scene.add(floor);

/* ---------------------------------------------------------------- materials */
// "결" grain: fine horizontal streaks used as a bump map on the case.
function grainTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#808080"; g.fillRect(0, 0, c.width, c.height);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) {
    const y = rnd() * c.height;
    const v = Math.floor(110 + rnd() * 40);
    g.strokeStyle = `rgba(${v},${v},${v},${0.25 + rnd() * 0.35})`;
    g.lineWidth = 0.5 + rnd() * 1.4;
    g.beginPath();
    const x0 = rnd() * c.width;
    g.moveTo(x0 - 300, y);
    g.lineTo(x0 + 300 + rnd() * 400, y + (rnd() - 0.5) * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const grain = grainTexture();

const shellMat = new THREE.MeshPhysicalMaterial({
  color: "#f1eee8", roughness: 0.3, metalness: 0,
  clearcoat: 1, clearcoatRoughness: 0.07,
  iridescence: 0.22, iridescenceIOR: 1.3, iridescenceThicknessMinimum: 120, iridescenceThicknessMaximum: 420,
  sheen: 0.3, sheenColor: new THREE.Color("#fff6ea"), sheenRoughness: 0.5,
});
const tipMat = new THREE.MeshPhysicalMaterial({
  color: "#d2cfc9", roughness: 0.78, metalness: 0,
  sheen: 0.7, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.6,
});
const goldMat = new THREE.MeshPhysicalMaterial({ color: "#d6b47c", metalness: 1, roughness: 0.2, clearcoat: 0.3 });
const grilleMat = new THREE.MeshStandardMaterial({ color: "#1b1b1d", metalness: 0.7, roughness: 0.45 });
const glossBlack = new THREE.MeshPhysicalMaterial({ color: "#050505", roughness: 0.12, clearcoat: 1 });
const caseInnerMat = new THREE.MeshStandardMaterial({ color: "#2b2926", roughness: 0.7, metalness: 0 });

/* --------------------------------------------------------------- the earbud */
function makeBud(mirror) {
  const root = new THREE.Group();
  const inner = new THREE.Group();
  if (mirror) inner.scale.x = -1;
  root.add(inner);

  const add = (parent, mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; };

  // head (ellipsoid)
  const head = add(inner, new THREE.Mesh(new THREE.SphereGeometry(0.42, 96, 64), shellMat));
  head.scale.set(1, 0.84, 0.88);

  // mic grille + optical sensor — spherical caps that hug the head
  const cap = (radius, theta, mat, dir) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 12, 0, Math.PI * 2, 0, theta), mat);
    m.quaternion.setFromUnitVectors(v3(0, 1, 0), dir.clone().normalize());
    head.add(m);
    return m;
  };
  cap(0.4235, 0.2, grilleMat, v3(-0.75, 0.5, -0.35));
  cap(0.4225, 0.075, glossBlack, v3(0.25, 0.15, 0.95));

  // nozzle: neck + gold ring + silicone tip
  const dir = v3(0.82, 0.14, 0.55).normalize();
  const nozzle = new THREE.Group();
  nozzle.quaternion.setFromUnitVectors(v3(0, 1, 0), dir);
  nozzle.position.copy(dir).multiplyScalar(0.27);
  inner.add(nozzle);
  const neck = add(nozzle, new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.17, 0.2, 64), shellMat));
  neck.position.y = 0.06;
  const ring = add(nozzle, new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 64), goldMat));
  ring.position.y = 0.155;
  const tipProfile = [
    [0.1, 0], [0.145, 0.008], [0.172, 0.04], [0.175, 0.08], [0.155, 0.12], [0.105, 0.148], [0.04, 0.158], [0.0, 0.16],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const tipSmooth = new THREE.SplineCurve(tipProfile).getPoints(40);
  tipSmooth[tipSmooth.length - 1].x = 0;
  const tip = add(nozzle, new THREE.Mesh(new THREE.LatheGeometry(tipSmooth, 72), tipMat));
  tip.position.y = 0.16;

  // stem with a gold band
  const stem = new THREE.Group();
  stem.position.set(-0.1, -0.22, -0.02);
  stem.rotation.z = 0.09;
  stem.rotation.x = -0.05;
  inner.add(stem);
  const stemMesh = add(stem, new THREE.Mesh(new THREE.CapsuleGeometry(0.108, 0.95, 16, 48), shellMat));
  stemMesh.position.y = -0.5;
  const band = add(stem, new THREE.Mesh(new THREE.CylinderGeometry(0.1105, 0.1105, 0.028, 64), goldMat));
  band.position.y = -0.88;
  const sensor = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.16, 6, 16), grilleMat);
  sensor.position.set(0, -0.62, 0.104);
  stem.add(sensor);

  return root;
}
const budR = makeBud(false);
const budL = makeBud(true);
scene.add(budR, budL);

/* --------------------------------------------------------- charging case */
const CW = 2.5, CH = 1.9, CD = 1.15, CR = 0.5;
const SEAM = 0.38;   // seam height in case-local space (case is centred at its origin)
const GAP = 0.006;   // half width of the dark seam line

const caseGroup = new THREE.Group();
caseGroup.position.y = CH / 2; // sits on the pedestal top (y = 0)
scene.add(caseGroup);

const caseGeo = new RoundedBoxGeometry(CW, CH, CD, 10, CR);
const caseMatBase = new THREE.MeshPhysicalMaterial({
  color: "#efece6", roughness: 0.34, metalness: 0,
  clearcoat: 1, clearcoatRoughness: 0.09,
  bumpMap: grain, bumpScale: 0.35,
  sheen: 0.25, sheenColor: new THREE.Color("#fff3e2"),
});
const bottomMat = caseMatBase.clone();
const lidMat = caseMatBase.clone();
const bottomPlaneLocal = new THREE.Plane(v3(0, -1, 0), SEAM - GAP); // keep y <= seam
const lidPlaneLocal = new THREE.Plane(v3(0, 1, 0), -(SEAM + GAP));  // keep y >= seam
const bottomPlane = new THREE.Plane();
const lidPlane = new THREE.Plane();
bottomMat.clippingPlanes = [bottomPlane];
lidMat.clippingPlanes = [lidPlane];

const caseBottom = new THREE.Mesh(caseGeo, bottomMat);
caseBottom.castShadow = caseBottom.receiveShadow = true;
caseGroup.add(caseBottom);

function roundedRect(w, d, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return new THREE.ShapeGeometry(s, 32);
}
const capGeo = roundedRect(CW - 0.012, CD - 0.012, CR - 0.006);
const bottomCap = new THREE.Mesh(capGeo, caseInnerMat);
bottomCap.rotation.x = -Math.PI / 2;
bottomCap.position.y = SEAM - GAP - 0.001;
bottomCap.receiveShadow = true;
caseGroup.add(bottomCap);
// two soft slot recesses on the inner deck
for (const sx of [-1, 1]) {
  const slot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), new THREE.MeshStandardMaterial({ color: "#070708", roughness: 0.9 }));
  slot.rotation.x = -Math.PI / 2;
  slot.scale.set(1.25, 1, 1);
  slot.position.set(sx * 0.6, SEAM - GAP, 0.04);
  caseGroup.add(slot);
}

const HINGE_Z = -CD / 2 + 0.1;
const lidPivot = new THREE.Group();
lidPivot.position.set(0, SEAM, HINGE_Z);
caseGroup.add(lidPivot);
const caseLid = new THREE.Mesh(caseGeo, lidMat);
caseLid.position.set(0, -SEAM, -HINGE_Z);
caseLid.castShadow = caseLid.receiveShadow = true;
lidPivot.add(caseLid);
const lidCap = new THREE.Mesh(capGeo, caseInnerMat);
lidCap.rotation.x = Math.PI / 2;
lidCap.position.y = SEAM + GAP + 0.001;
caseLid.add(lidCap);

// status light on the front
const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.9, 0.75), toneMapped: true });
const led = new THREE.Mesh(new THREE.CircleGeometry(0.014, 32), ledMat);
led.position.set(0, SEAM - 0.3, CD / 2 + 0.002);
caseGroup.add(led);

// where the buds rest inside the case
const anchorR = new THREE.Object3D();
anchorR.position.set(0.6, SEAM + 0.1, 0.06);
anchorR.rotation.set(0, -2.2, 0);
anchorR.scale.setScalar(0.85);
const anchorL = new THREE.Object3D();
anchorL.position.set(-0.6, SEAM + 0.1, 0.06);
anchorL.rotation.set(0, 2.2, 0);
anchorL.scale.setScalar(0.85);
caseGroup.add(anchorR, anchorL);

/* ----------------------------------------------------------------- pedestal */
const pedestal = new THREE.Group();
scene.add(pedestal);
const plinth = new THREE.Mesh(
  new THREE.CylinderGeometry(1.85, 1.9, 0.32, 160),
  new THREE.MeshPhysicalMaterial({ color: "#0b0b0c", roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
);
plinth.position.y = -0.16;
plinth.receiveShadow = true;
pedestal.add(plinth);
const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) });
const rim = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.0055, 8, 320), rimMat);
rim.rotation.x = Math.PI / 2;
rim.position.y = 0.0;
pedestal.add(rim);
const RIM_GOLD = new THREE.Color("#ffcf8a");

/* ------------------------------------------------------------------- lights */
function spot(hex, pos, target, angle, penumbra, shadow) {
  const l = new THREE.SpotLight(hex, 0, 0, angle, penumbra, 2);
  l.position.set(...pos);
  l.target.position.set(...target);
  scene.add(l, l.target);
  if (shadow) {
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.bias = -0.0002;
    l.shadow.normalBias = 0.02;
    l.shadow.camera.near = 2;
    l.shadow.camera.far = 20;
  }
  return l;
}
const keyLight = spot(0xfff3e6, [-3.2, 6, 4.2], [0, 1, 0], 0.45, 0.85, true);
const rimL = spot(0xdbe6ff, [-4.5, 2.6, -4.2], [0, 1.4, 0], 0.5, 0.7, false);
const rimR = spot(0xffe0bc, [4.8, 3.2, -3.6], [0, 1.4, 0], 0.5, 0.7, false);
const topPool = spot(0xffffff, [0, 8.5, 0.4], [0, 0, 0], 0.32, 0.9, false);
const sweep = spot(0xffffff, [0, 3, 6], [0, 1.4, 0], 0.3, 0.9, false);
const fill = new THREE.HemisphereLight(0x8d8a86, 0x050505, 0);
scene.add(fill);

/* -------------------------------------------------------- opening light line */
const lineMat = new THREE.MeshBasicMaterial({
  color: new THREE.Color(5, 4.4, 3.6), transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false,
});
const lightLine = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.0035), lineMat);
lightLine.position.set(0, 0, -3);
lightLine.renderOrder = 10;
camera.add(lightLine);

/* --------------------------------------------------------------------- dust */
const DUST = 420;
const dustBase = new Float32Array(DUST * 4);
let s = 11;
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < DUST; i++) {
  dustBase[i * 4] = (rnd() - 0.5) * 9;
  dustBase[i * 4 + 1] = rnd() * 4.6;
  dustBase[i * 4 + 2] = (rnd() - 0.5) * 7;
  dustBase[i * 4 + 3] = rnd() * Math.PI * 2;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
const dotTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const dustMat = new THREE.PointsMaterial({
  size: 0.03, map: dotTex, transparent: true, opacity: 0, depthWrite: false,
  blending: THREE.AdditiveBlending, color: new THREE.Color("#d9cbb5"), fog: true,
});
const dust = new THREE.Points(dustGeo, dustMat);
dust.frustumCulled = false;
scene.add(dust);
function updateDust(t) {
  const p = dustGeo.attributes.position.array;
  for (let i = 0; i < DUST; i++) {
    const ph = dustBase[i * 4 + 3];
    const y = (dustBase[i * 4 + 1] + t * 0.06) % 4.6 - 0.3;
    p[i * 3] = dustBase[i * 4] + Math.sin(t * 0.2 + ph) * 0.15;
    p[i * 3 + 1] = y;
    p[i * 3 + 2] = dustBase[i * 4 + 2] + Math.cos(t * 0.17 + ph) * 0.15;
  }
  dustGeo.attributes.position.needsUpdate = true;
}

/* ---------------------------------------------------------- post-processing */
const composer = new EffectComposer(
  renderer,
  new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4 }),
);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(16, 9), 0.5, 0.55, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// vignette + fine film grain on the display-referred image
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAspect: { value: 16 / 9 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uAspect;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
      float v = smoothstep(1.25, 0.35, length(q));
      c.rgb *= mix(0.55, 1.0, v);
      float n = hash(vUv * 1024.0 + fract(uTime * 7.31) * 113.0) - 0.5;
      c.rgb += n * 0.022;
      gl_FragColor = c;
    }`,
});
composer.addPass(finish);

/* ------------------------------------------------------------------- layout */
const fadeEl = document.getElementById("fade");
function layout() {
  const W = window.innerWidth, H = window.innerHeight;
  let w = W, h = (W * 9) / 16;
  if (h > H) { h = H; w = (H * 16) / 9; }
  w = Math.round(w); h = Math.round(h);
  stage.style.width = `${w}px`;
  stage.style.height = `${h}px`;
  stage.style.fontSize = `${w / 100}px`; // 1em = 1% of the stage width
  // keep the drawing buffer at most ~2600 px wide so 4K / HiDPI screens stay smooth
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, Math.max(1, 2600 / w)));
  renderer.setSize(w, h, false);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", layout);
layout();

/* ---------------------------------------------------------------- the edit */
// Shot list (seconds): A 0–4.5 macro reveal · B 4.5–9 the pair · C 9–13.5 case · D 13.5–20 hero / end card
const CUTS = [4.5, 9, 13.5];
const shots = {
  A: { t0: 0, t1: 4.5, from: v3(1.55, 1.98, 2.05), to: v3(0.45, 1.5, 2.45), lookFrom: v3(0.08, 1.42, 0), lookTo: v3(0.02, 1.48, 0), fov: 28 },
  B: { t0: 4.5, t1: 9, from: v3(-1.4, 2.15, 5.7), to: v3(0.7, 1.75, 5.2), lookFrom: v3(-0.95, 1.6, 0), lookTo: v3(-0.9, 1.62, 0), fov: 30 },
  C: { t0: 9, t1: 13.5, from: v3(1.6, 0.75, 7.6), to: v3(0.2, 1.9, 6.6), lookFrom: v3(-1.05, 0.9, 0), lookTo: v3(-1.15, 1.0, 0), fov: 30 },
  D: { t0: 13.5, t1: 20, from: v3(0.5, 2.05, 6.9), to: v3(-0.2, 1.8, 8.3), lookFrom: v3(-1.45, 1.55, 0), lookTo: v3(-1.75, 1.5, 0), fov: 30 },
};
const tmpV = new THREE.Vector3(), tmpL = new THREE.Vector3();
function runCamera(shot, t) {
  const k = easeInOut((t - shot.t0) / (shot.t1 - shot.t0));
  lerpV(shot.from, shot.to, k, tmpV);
  lerpV(shot.lookFrom, shot.lookTo, k, tmpL);
  // a breath of drift so nothing ever feels locked off
  tmpV.x += Math.sin(t * 0.7) * 0.02;
  tmpV.y += Math.sin(t * 0.9 + 1) * 0.015;
  camera.position.copy(tmpV);
  camera.lookAt(tmpL);
  if (camera.fov !== shot.fov) { camera.fov = shot.fov; camera.updateProjectionMatrix(); }
}

const e = new THREE.Euler();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
const pa = new THREE.Vector3(), pb = new THREE.Vector3(), sa = new THREE.Vector3();
function placeBud(bud, pos, rx, ry, rz, scale = 1) {
  bud.position.copy(pos);
  bud.rotation.set(rx, ry, rz);
  bud.scale.setScalar(scale);
}
function budFromAnchor(bud, anchor) {
  anchor.getWorldPosition(bud.position);
  anchor.getWorldQuaternion(bud.quaternion);
  anchor.getWorldScale(sa);
  bud.scale.copy(sa);
}

function setLights(t, shot) {
  // base levels per shot; the softbox environment rotates through every shot,
  // so long strip highlights glide across the shells (the "light sweep")
  let key = 7, rl = 16, rr = 13, pool = 0, env = 0.95, hemi = 0.03;
  if (shot === "A") {
    rl *= smooth(0.7, 2.0, t); rr *= smooth(1.0, 2.3, t);
    key *= smooth(1.6, 3.4, t);
    env *= smooth(1.0, 3.4, t);
    hemi *= smooth(2.0, 3.6, t);
  }
  if (shot === "C" || shot === "D") { pool = 16; key = 6; }
  const sh = shots[shot];
  const k = clamp01((t - sh.t0) / (sh.t1 - sh.t0));
  scene.environmentRotation.y = lerp(-0.9, 0.9, k) + (shot === "B" ? 2.2 : shot === "D" ? 0.6 : 0);
  // a soft overhead kicker glides left→right through each shot
  sweep.position.set(lerp(-5, 5, k), 6.5, 1.5);
  sweep.intensity = 6 * Math.sin(Math.PI * k);
  keyLight.intensity = key;
  rimL.intensity = rl;
  rimR.intensity = rr;
  topPool.intensity = pool;
  scene.environmentIntensity = env;
  fill.intensity = hemi;
  sky.material.uniforms.uGlowAmt.value = shot === "A" ? smooth(1.5, 4, t) : 1;
}

function update(t) {
  const shot = t < CUTS[0] ? "A" : t < CUTS[1] ? "B" : t < CUTS[2] ? "C" : "D";
  runCamera(shots[shot], t);
  setLights(t, shot);

  // opening: a hairline of light draws across the dark, then gives way to the product
  if (shot === "A") {
    const grow = easeOutCubic(t / 1.5);
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 3 * camera.aspect;
    lightLine.scale.x = Math.max(0.0001, grow * halfW * 2.1);
    lightLine.position.y = lerp(0, -0.05, smooth(1.2, 2.4, t));
    lineMat.opacity = smooth(0.05, 0.4, t) * (1 - smooth(1.5, 2.6, t));
    lightLine.visible = lineMat.opacity > 0.001;
  } else lightLine.visible = false;

  dustMat.opacity = 0.32 * smooth(1.2, 3.5, t) * (1 - smooth(19.2, 19.9, t));
  updateDust(t);

  const showCase = shot === "C" || shot === "D";
  caseGroup.visible = pedestal.visible = showCase;
  budL.visible = shot !== "A";
  budR.visible = true;

  // pedestal rim glow
  const rimK = shot === "C" ? smooth(9.2, 10.6, t) : shot === "D" ? 1 : 0;
  rimMat.color.copy(RIM_GOLD).multiplyScalar(4.5 * rimK);

  if (shot === "A") {
    const k = (t - 0) / 4.5;
    placeBud(budR, v3(0, 1.58 + Math.sin(t * 1.1) * 0.015, 0), 0.12, lerp(-2.55, -1.15, easeInOut(k)), -0.06);
  } else if (shot === "B") {
    const k = easeInOut((t - 4.5) / 4.5);
    const orbit = lerp(-0.35, 0.45, k);
    const c = v3(0, 1.62, 0);
    const offR = v3(0.72, 0.1 + Math.sin(t * 1.3) * 0.03, 0).applyAxisAngle(v3(0, 1, 0), orbit);
    const offL = v3(-0.72, -0.1 + Math.sin(t * 1.3 + 2) * 0.03, 0).applyAxisAngle(v3(0, 1, 0), orbit);
    placeBud(budR, c.clone().add(offR), 0.1, orbit - 1.95 + k * 0.5, 0.12);
    placeBud(budL, c.clone().add(offL), -0.05, orbit + 1.95 - k * 0.3, -0.12);
  }

  if (showCase) {
    caseGroup.rotation.y = shot === "C"
      ? lerp(0.75, -0.12, easeInOut((t - 9) / 4.5))
      : lerp(-0.12, 0.22, easeInOut((t - 13.5) / 6.5));
    const open = shot === "C" ? easeInOut((t - 10.1) / 1.7) : 1;
    lidPivot.rotation.x = -THREE.MathUtils.degToRad(108) * open;
    ledMat.color.setRGB(1, 0.92, 0.78).multiplyScalar(0.15 + 1.8 * smooth(10.2, 10.8, t));
    caseGroup.updateMatrixWorld(true);
    bottomPlane.copy(bottomPlaneLocal).applyMatrix4(caseBottom.matrixWorld);
    lidPlane.copy(lidPlaneLocal).applyMatrix4(caseLid.matrixWorld);

    if (shot === "C") {
      budFromAnchor(budR, anchorR);
      budFromAnchor(budL, anchorL);
    } else {
      // buds lift out of the case and settle into a floating hero pose
      const rise = (delay) => easeInOut((t - 13.8 - delay) / 2.6);
      const pairs = [
        [budR, anchorR, v3(0.8, 2.78, 0.35), new THREE.Euler(0.08, -1.25, 0.14), 0],
        [budL, anchorL, v3(-0.8, 2.6, 0.25), new THREE.Euler(-0.02, 1.35, -0.14), 0.18],
      ];
      for (const [bud, anchor, target, rot, delay] of pairs) {
        const k = rise(delay);
        anchor.getWorldPosition(pa);
        anchor.getWorldQuaternion(qa);
        pb.copy(target);
        pb.y += Math.sin(t * 1.2 + delay * 9) * 0.035 * k;
        e.copy(rot); e.y += Math.sin(t * 0.5 + delay * 5) * 0.12 * k;
        qb.setFromEuler(e);
        // arc: rise straight up first, then drift outwards
        const up = easeOutCubic(k);
        bud.position.set(lerp(pa.x, pb.x, k), lerp(pa.y, pb.y, up), lerp(pa.z, pb.z, k));
        bud.quaternion.copy(qa).slerp(qb, smooth(0.15, 1, k));
        bud.scale.setScalar(lerp(0.85, 1, k));
      }
    }
  }

  // dip to black on each cut and at the end (the film opens on black lights, so no fade-in is needed)
  let fade = 0;
  for (const c of CUTS) fade = Math.max(fade, 1 - smooth(0.0, 0.22, Math.abs(t - c)));
  fade = Math.max(fade, smooth(19.35, 19.95, t));
  fadeEl.style.opacity = fade.toFixed(3);

  updateCopy(t);
}

/* -------------------------------------------------------------------- copy */
const copyEls = [...document.querySelectorAll("#copy .t")].map((el) => ({
  el, tin: parseFloat(el.dataset.in), tout: parseFloat(el.dataset.out),
  track: el.dataset.track === "1", grow: el.dataset.grow === "1",
}));
function updateCopy(t) {
  for (const c of copyEls) {
    const a = smooth(c.tin, c.tin + 0.9, t) * (1 - smooth(c.tout - 0.45, c.tout, t));
    c.el.style.opacity = a.toFixed(3);
    if (a <= 0) continue;
    const rise = 1 - easeOutCubic((t - c.tin) / 1.2);
    if (c.grow) {
      c.el.style.transform = `scaleX(${easeOutCubic((t - c.tin) / 1.4).toFixed(4)})`;
    } else {
      c.el.style.transform = `translateY(${(rise * 0.9).toFixed(3)}em)`;
      c.el.style.filter = rise > 0.01 ? `blur(${(rise * 0.35).toFixed(3)}em)` : "none";
    }
    if (c.track) c.el.style.letterSpacing = `${lerp(0.06, 0.28, 1 - easeOutCubic((t - c.tin) / 2.4)).toFixed(4)}em`;
  }
}

/* -------------------------------------------------------------------- loop */
const timer = new THREE.Timer();
timer.connect(document);
renderer.setAnimationLoop(() => {
  timer.update();
  const t = FIXED_T !== null ? FIXED_T : timer.getElapsed() % DURATION;
  update(t);
  finish.uniforms.uTime.value = t;
  composer.render();
});
