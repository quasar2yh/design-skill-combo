import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FOG_FAR, FOG_NEAR, LANE_WIDTH } from '../game/config';
import { PALETTE, SURF, createRimMaterial, getGlowTexture, jiggle, paint } from './materials';

const SEGMENT_LENGTH = 20;
const SEGMENT_COUNT = 7; // 140 m of pooled ground pieces
const SCENERY_SPAN = 150; // recycle window for trees/props (z from +18 to -132)
const SCENERY_FRONT = 18;
const PATH_HALF = LANE_WIDTH * 1.5 + 0.35;

interface Prop {
  x: number;
  z: number;
  y: number;
  s: number;
  rot: number;
}

/** Instanced scenery that scrolls with the world and recycles itself. */
class PropField {
  readonly mesh: THREE.InstancedMesh;
  private readonly props: Prop[] = [];
  private readonly matrix = new THREE.Matrix4();
  private readonly quat = new THREE.Quaternion();
  private readonly pos = new THREE.Vector3();
  private readonly scl = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);

  constructor(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    count: number,
    private readonly rng: () => number,
    private readonly place: (prop: Prop, rng: () => number) => void,
    castShadow = false,
  ) {
    this.mesh = new THREE.InstancedMesh(geometry, material, count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = castShadow;
    this.mesh.receiveShadow = false;
    for (let i = 0; i < count; i += 1) {
      const prop: Prop = { x: 0, z: 0, y: 0, s: 1, rot: 0 };
      this.place(prop, rng);
      prop.z = SCENERY_FRONT - rng() * SCENERY_SPAN;
      this.props.push(prop);
    }
    this.write();
  }

  update(dz: number): void {
    for (const prop of this.props) {
      prop.z += dz;
      if (prop.z > SCENERY_FRONT) {
        prop.z -= SCENERY_SPAN;
        this.place(prop, this.rng);
      }
    }
    this.write();
  }

  private write(): void {
    for (let i = 0; i < this.props.length; i += 1) {
      const p = this.props[i];
      this.quat.setFromAxisAngle(this.up, p.rot);
      this.pos.set(p.x, p.y, p.z);
      this.scl.setScalar(p.s);
      this.matrix.compose(this.pos, this.quat, this.scl);
      this.mesh.setMatrixAt(i, this.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export class Environment {
  readonly group = new THREE.Group();
  readonly sky = new THREE.Group();
  readonly moonLight: THREE.DirectionalLight;
  private sceneryMat: THREE.MeshStandardMaterial | null = null;
  private readonly segments: THREE.Group[] = [];
  private readonly fields: PropField[] = [];
  private readonly wisps: THREE.Points;
  private readonly wispPositions: Float32Array;
  private readonly wispMaterial: THREE.ShaderMaterial;
  private starMaterial!: THREE.ShaderMaterial;
  private readonly disposables: Array<{ dispose(): void }> = [];

  constructor(scene: THREE.Scene, private readonly rng: () => number) {
    scene.background = PALETTE.night.clone();
    scene.fog = new THREE.Fog(PALETTE.night.clone().multiplyScalar(0.92), FOG_NEAR, FOG_FAR);

    // Lights: cool moon key from upper-left behind the camera so the faces the
    // player reads are lit; hemisphere fill between night sky and forest floor.
    const hemi = new THREE.HemisphereLight('#5e78ad', '#0f1d1a', 0.95);
    scene.add(hemi);
    this.moonLight = new THREE.DirectionalLight(PALETTE.moon, 1.7);
    this.moonLight.position.set(-7, 13, 8);
    this.moonLight.target.position.set(0, 0, -6);
    this.moonLight.castShadow = true;
    this.moonLight.shadow.mapSize.set(1024, 1024);
    this.moonLight.shadow.camera.near = 1;
    this.moonLight.shadow.camera.far = 50;
    this.moonLight.shadow.camera.left = -10;
    this.moonLight.shadow.camera.right = 10;
    this.moonLight.shadow.camera.top = 18;
    this.moonLight.shadow.camera.bottom = -12;
    this.moonLight.shadow.bias = -0.0008;
    this.moonLight.shadow.normalBias = 0.03;
    scene.add(this.moonLight, this.moonLight.target);
    // Back/rim light from the visible moon (ahead, upper-left): no shadow, it
    // only edges silhouettes so hero, hazards and trees separate from the dark.
    const rim = new THREE.DirectionalLight('#a9c8ff', 1.25);
    rim.position.set(-0.42, 0.36, -1).multiplyScalar(30);
    rim.target.position.set(0, 0, 0);
    scene.add(rim, rim.target);

    this.buildSky();
    this.buildGround();
    this.buildScenery();

    // Ambient forest fireflies (world-space points that drift and flicker).
    const wispCount = 180;
    this.wispPositions = new Float32Array(wispCount * 3);
    const phases = new Float32Array(wispCount);
    for (let i = 0; i < wispCount; i += 1) {
      this.placeWisp(i, SCENERY_FRONT - rng() * SCENERY_SPAN);
      phases[i] = rng() * 100;
    }
    const wispGeo = new THREE.BufferGeometry();
    wispGeo.setAttribute('position', new THREE.BufferAttribute(this.wispPositions, 3).setUsage(THREE.DynamicDrawUsage));
    wispGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    this.wispMaterial = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uScale: { value: 300 }, uColor: { value: PALETTE.firefly.clone().multiplyScalar(2.4) } },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        uniform float uScale;
        varying float vGlow;
        varying float vFog;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.7 + aPhase) * 0.6;
          p.y += sin(uTime * 0.9 + aPhase * 1.3) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float blink = sin(uTime * 1.6 + aPhase * 3.0);
          vGlow = smoothstep(-0.2, 1.0, blink);
          vFog = smoothstep(${FOG_FAR.toFixed(1)}, ${(FOG_NEAR * 0.8).toFixed(1)}, -mv.z);
          gl_PointSize = 0.16 * uScale / max(0.5, -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vGlow;
        varying float vFog;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(uColor, a * a * vGlow * (0.25 + 0.75 * vFog));
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.wisps = new THREE.Points(wispGeo, this.wispMaterial);
    this.wisps.frustumCulled = false;
    this.group.add(this.wisps);
    this.disposables.push(wispGeo, this.wispMaterial);

    scene.add(this.group, this.sky);
  }

  setViewportHeight(pixels: number): void {
    this.wispMaterial.uniforms.uScale.value = pixels * 0.85;
    this.starMaterial.uniforms.uScale.value = Math.max(1, pixels / 720);
  }

  /** dz: metres the world moved toward the camera this frame. */
  update(dz: number, time: number, camera: THREE.Camera): void {
    for (const segment of this.segments) {
      segment.position.z += dz;
      if (segment.position.z - SEGMENT_LENGTH / 2 > 16) {
        segment.position.z -= SEGMENT_LENGTH * SEGMENT_COUNT;
        segment.scale.x = this.rng() < 0.5 ? -1 : 1; // mirror for variety
      }
    }
    for (const field of this.fields) field.update(dz);
    if (this.sceneryMat) this.sceneryMat.userData.swayUniforms.uTime.value = time;
    for (let i = 0; i < this.wispPositions.length / 3; i += 1) {
      this.wispPositions[i * 3 + 2] += dz;
      if (this.wispPositions[i * 3 + 2] > SCENERY_FRONT) this.placeWisp(i, this.wispPositions[i * 3 + 2] - SCENERY_SPAN);
    }
    this.wisps.geometry.attributes.position.needsUpdate = true;
    this.wispMaterial.uniforms.uTime.value = time;
    this.starMaterial.uniforms.uTime.value = time;
    this.sky.position.copy(camera.position);
  }

  private placeWisp(i: number, z: number): void {
    const side = this.rng() < 0.5 ? -1 : 1;
    this.wispPositions[i * 3] = side * (PATH_HALF + 1 + this.rng() * 22);
    this.wispPositions[i * 3 + 1] = 0.4 + this.rng() * 4.5;
    this.wispPositions[i * 3 + 2] = z;
  }

  // -------------------------------------------------------------------------

  private buildSky(): void {
    const skyGeo = new THREE.SphereGeometry(320, 32, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color('#070c1c') },
        uHorizon: { value: PALETTE.night.clone().multiplyScalar(0.92) },
        uMoonDir: { value: new THREE.Vector3(-0.42, 0.36, -1).normalize() },
        uMoon: { value: PALETTE.moon.clone() },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uMoonDir;
        uniform vec3 uMoon;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uTop, pow(h, 0.55));
          float m = max(dot(normalize(vDir), uMoonDir), 0.0);
          col += uMoon * (pow(m, 18.0) * 0.22 + pow(m, 4.0) * 0.05);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    sky.renderOrder = -10;
    this.sky.add(sky);

    // Stars
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    const starPhase = new Float32Array(starCount);
    const v = new THREE.Vector3();
    for (let i = 0; i < starCount; i += 1) {
      v.set(this.rng() * 2 - 1, 0.08 + this.rng() * 0.92, this.rng() * 2 - 1).normalize().multiplyScalar(300);
      v.toArray(starPos, i * 3);
      starPhase[i] = this.rng() * 10;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));
    this.starMaterial = new THREE.ShaderMaterial({
      fog: false,
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        uniform float uScale;
        varying float vA;
        void main() {
          vA = 0.45 + 0.55 * sin(uTime * (0.8 + fract(aPhase) * 1.5) + aPhase * 6.0);
          vA *= smoothstep(0.05, 0.35, normalize(position).y);
          gl_PointSize = (1.2 + fract(aPhase * 3.7) * 1.8) * uScale;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(vec3(0.82, 0.89, 1.0) * 0.9, vA * smoothstep(0.5, 0.1, d));
        }`,
    });
    const stars = new THREE.Points(starGeo, this.starMaterial);
    stars.renderOrder = -9;
    this.sky.add(stars);

    // Moon disc + halo (HDR → bloom)
    const moonDir = new THREE.Vector3(-0.42, 0.36, -1).normalize();
    const moonTex = this.makeMoonTexture();
    const moon = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: moonTex, color: PALETTE.moon.clone().multiplyScalar(2.4), fog: false, depthWrite: false, transparent: true }),
    );
    moon.position.copy(moonDir).multiplyScalar(280);
    moon.scale.setScalar(30);
    moon.renderOrder = -8;
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: PALETTE.moon.clone().multiplyScalar(0.55),
        fog: false,
        depthWrite: false,
        transparent: true,
        blending: THREE.AdditiveBlending,
      }),
    );
    halo.position.copy(moon.position);
    halo.scale.setScalar(140);
    halo.renderOrder = -8;
    this.sky.add(halo, moon);

    // Distant treeline silhouettes: two cylindrical bands for depth layering.
    const bands: Array<[number, number, string, number]> = [
      [270, 70, '#121f36', 11],
      [220, 52, '#0e1a26', 23],
    ];
    for (const [radius, height, color, seed] of bands) {
      const tex = this.makeTreelineTexture(seed);
      const geo = new THREE.CylinderGeometry(radius, radius, height, 48, 1, true);
      const mat = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false });
      const band = new THREE.Mesh(geo, mat);
      band.position.y = height / 2 - 6;
      band.renderOrder = -7;
      this.sky.add(band);
      this.disposables.push(geo, mat, tex);
    }
    this.disposables.push(skyGeo, skyMat, starGeo, this.starMaterial, moonTex);
  }

  private buildGround(): void {
    const pathTex = this.makePathTexture();
    const floorTex = this.makeFloorTexture();
    const pathMat = new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.95, color: '#ffffff' });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 1, color: '#ffffff' });
    const pathGeo = new THREE.PlaneGeometry(PATH_HALF * 2 + 0.6, SEGMENT_LENGTH).rotateX(-Math.PI / 2);
    const floorGeo = new THREE.PlaneGeometry(110, SEGMENT_LENGTH).rotateX(-Math.PI / 2).translate(0, -0.02, 0);
    // Edge roots/stones baked into the segment so each piece is one prefab.
    const edgeParts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 22; i += 1) {
      const side = i % 2 ? 1 : -1;
      const stone = jiggle(new THREE.IcosahedronGeometry(0.18 + ((i * 37) % 11) * 0.025, 0), 0.25, i);
      stone.scale(1.3, 0.6, 1).translate(side * (PATH_HALF + 0.1 + ((i * 13) % 5) * 0.08), 0.04, -SEGMENT_LENGTH / 2 + (i + 0.5) * (SEGMENT_LENGTH / 22));
      edgeParts.push(paint(stone, '#59646b', 0.15, i, SURF.stone));
    }
    for (let i = 0; i < 6; i += 1) {
      const side = i % 2 ? 1 : -1;
      const root = new THREE.CylinderGeometry(0.06, 0.11, 2.2, 5).rotateZ(Math.PI / 2 - 0.25 * side).rotateY(0.6 * side);
      root.translate(side * (PATH_HALF + 0.4), 0.05, -8 + i * 3.1);
      edgeParts.push(paint(root, '#3a281c', 0.15, i + 50, SURF.barkY));
    }
    const edgeGeo = mergeGeometries(edgeParts);
    if (!edgeGeo) throw new Error('edge merge failed');
    const edgeMat = createRimMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }, 0.25);

    for (let i = 0; i < SEGMENT_COUNT; i += 1) {
      const segment = new THREE.Group();
      const path = new THREE.Mesh(pathGeo, pathMat);
      path.receiveShadow = true;
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.receiveShadow = true;
      const edge = new THREE.Mesh(edgeGeo, edgeMat);
      segment.add(floor, path, edge);
      segment.position.z = SEGMENT_LENGTH * 0.5 + 10 - i * SEGMENT_LENGTH;
      this.segments.push(segment);
      this.group.add(segment);
    }
    this.disposables.push(pathTex, floorTex, pathMat, floorMat, pathGeo, floorGeo, edgeGeo, edgeMat);
  }

  private buildScenery(): void {
    const rng = this.rng;
    const sceneryMat = createRimMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }, 0.14, 2.8, PALETTE.moon, { sway: true });
    this.sceneryMat = sceneryMat;
    this.disposables.push(sceneryMat);

    const sideX = (min: number, max: number) => (rng() < 0.5 ? -1 : 1) * (min + Math.pow(rng(), 1.4) * (max - min));

    // Pines
    const pine = this.mergeKit([
      paint(new THREE.CylinderGeometry(0.13, 0.27, 2.6, 7).translate(0, 1.3, 0), '#2e2219', 0.1, 1, SURF.barkY),
      paint(pineTier(1.85, 1.9, 9, 0.5, 1).translate(0, 1.55, 0), '#143024', 0.1, 2, SURF.leaf),
      paint(pineTier(1.5, 1.7, 9, 0.45, 2).translate(0, 2.55, 0), '#163628', 0.1, 3, SURF.leaf),
      paint(pineTier(1.15, 1.5, 8, 0.4, 3).translate(0, 3.5, 0), '#193b2c', 0.1, 4, SURF.leaf),
      paint(pineTier(0.75, 1.4, 7, 0.32, 4).translate(0, 4.35, 0), '#1c4030', 0.1, 5, SURF.leaf),
    ]);
    this.addField(pine, sceneryMat, 150, (p, r) => {
      p.x = sideX(PATH_HALF + 2.4, 42);
      p.y = 0;
      p.s = 0.9 + r() * 1.1 + (Math.abs(p.x) > 14 ? 0.5 : 0);
      p.rot = r() * Math.PI * 2;
    });

    // Broadleaf trees with round canopies
    const broad = this.mergeKit([
      paint(new THREE.CylinderGeometry(0.18, 0.34, 3, 7).translate(0, 1.5, 0), '#30241b', 0.1, 5, SURF.barkY),
      paint(new THREE.CylinderGeometry(0.06, 0.12, 1.4, 5).translate(0, 0.7, 0).rotateZ(0.7).translate(0.15, 2.2, 0), '#30241b', 0.1, 51, SURF.barkY),
      paint(new THREE.CylinderGeometry(0.05, 0.1, 1.2, 5).translate(0, 0.6, 0).rotateZ(-0.8).rotateY(0.9).translate(-0.1, 2.4, 0), '#30241b', 0.1, 52, SURF.barkY),
      paint(jiggle(new THREE.IcosahedronGeometry(1.5, 1), 0.16, 4).translate(0, 3.6, 0), '#1a3527', 0.12, 6, SURF.leaf),
      paint(jiggle(new THREE.IcosahedronGeometry(1.1, 1), 0.16, 5).translate(0.95, 3.05, 0.3), '#21402e', 0.12, 7, SURF.leaf),
      paint(jiggle(new THREE.IcosahedronGeometry(1.0, 1), 0.16, 6).translate(-0.85, 3.25, -0.4), '#173023', 0.12, 8, SURF.leaf),
      paint(jiggle(new THREE.IcosahedronGeometry(0.75, 1), 0.18, 7).translate(0.2, 4.5, 0.2), '#1f3d2c', 0.12, 9, SURF.leaf),
    ]);
    this.addField(broad, sceneryMat, 60, (p, r) => {
      p.x = sideX(PATH_HALF + 3.2, 38);
      p.y = 0;
      p.s = 0.9 + r() * 0.8;
      p.rot = r() * Math.PI * 2;
    });

    // Bushes and ferns hugging the path
    const bush = this.mergeKit([
      paint(jiggle(new THREE.IcosahedronGeometry(0.6, 1), 0.2, 9).scale(1.2, 0.75, 1).translate(0, 0.3, 0), '#1f3b2a', 0.12, 9, SURF.leaf),
      paint(jiggle(new THREE.IcosahedronGeometry(0.42, 1), 0.2, 10).translate(0.55, 0.22, 0.2), '#284a33', 0.12, 10, SURF.leaf),
      ...fernFan(7, 0.75, '#2f5a3a', 11).map((g) => g.translate(-0.45, 0, 0.25)),
    ]);
    this.addField(bush, sceneryMat, 110, (p, r) => {
      p.x = sideX(PATH_HALF + 0.6, 9);
      p.y = 0;
      p.s = 0.6 + r() * 0.9;
      p.rot = r() * Math.PI * 2;
    });

    // Forest-floor cover between the trees: grass tufts and fern fans (instanced,
    // ground-hugging, so the floor reads as undergrowth instead of a flat plane).
    const grass = this.mergeKit([...grassTuft(9, 0.55, '#2d4b2f', 21), ...grassTuft(5, 0.4, '#38593a', 22).map((g) => g.translate(0.35, 0, 0.2))]);
    this.addField(grass, sceneryMat, 260, (p, r) => {
      p.x = sideX(PATH_HALF + 0.9, 24);
      p.y = 0;
      p.s = 0.7 + r() * 0.9;
      p.rot = r() * Math.PI * 2;
    });
    const fern = this.mergeKit([...fernFan(8, 0.95, '#2b5536', 31), ...fernFan(6, 0.7, '#346440', 32).map((g) => g.translate(0.5, 0, -0.3))]);
    this.addField(fern, sceneryMat, 120, (p, r) => {
      p.x = sideX(PATH_HALF + 1.4, 20);
      p.y = 0;
      p.s = 0.8 + r() * 0.8;
      p.rot = r() * Math.PI * 2;
    });

    // Glowing mushrooms (bloom accents along the verge)
    const mushroomMat = new THREE.MeshBasicMaterial({ vertexColors: true });
    const capColor = new THREE.Color('#8fdcff').multiplyScalar(1.9);
    const stemColor = PALETTE.moon.clone().multiplyScalar(0.55);
    const mushroom = this.mergeKit([
      paint(new THREE.CylinderGeometry(0.04, 0.05, 0.26, 5).translate(0, 0.13, 0), stemColor, 0, 1),
      paint(new THREE.SphereGeometry(0.13, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1).translate(0, 0.26, 0), capColor, 0, 2),
      paint(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 5).translate(0.16, 0.08, 0.08), stemColor, 0, 3),
      paint(new THREE.SphereGeometry(0.09, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1).translate(0.16, 0.16, 0.08), capColor, 0, 4),
    ]);
    this.disposables.push(mushroomMat);
    this.addField(mushroom, mushroomMat, 46, (p, r) => {
      p.x = sideX(PATH_HALF + 0.5, 7);
      p.y = 0;
      p.s = 0.8 + r() * 1.0;
      p.rot = r() * Math.PI * 2;
    });

    // Large standing stones deeper in the forest (landmarks)
    const monolith = this.mergeKit([
      paint(jiggle(new THREE.IcosahedronGeometry(1, 1), 0.12, 12).scale(0.9, 2.2, 0.7).translate(0, 1.6, 0), '#56616b', 0.1, 12, SURF.stone),
      paint(jiggle(new THREE.IcosahedronGeometry(0.6, 1), 0.2, 13).scale(1.4, 0.4, 1.2).translate(0, 3.5, 0), '#3f6234', 0.12, 13, SURF.moss),
    ]);
    this.addField(monolith, sceneryMat, 10, (p, r) => {
      p.x = sideX(PATH_HALF + 6, 24);
      p.y = 0;
      p.s = 0.8 + r() * 0.8;
      p.rot = r() * Math.PI * 2;
    });
  }

  private mergeKit(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
    const merged = mergeGeometries(parts);
    if (!merged) throw new Error('scenery merge failed');
    this.disposables.push(merged);
    return merged;
  }

  private addField(geometry: THREE.BufferGeometry, material: THREE.Material, count: number, place: (p: Prop, r: () => number) => void): void {
    const field = new PropField(geometry, material, count, this.rng, place);
    this.fields.push(field);
    this.group.add(field.mesh);
  }

  // ---- Canvas textures ------------------------------------------------------

  private canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    return [canvas, ctx];
  }

  private texture(canvas: HTMLCanvasElement, repeatY = 1): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, repeatY);
    tex.anisotropy = 4;
    return tex;
  }

  /** Draws a shape at y and its wrapped copy so the texture tiles along the path. */
  private wrapped(ctx: CanvasRenderingContext2D, height: number, y: number, draw: (yy: number) => void): void {
    draw(y);
    if (y < 40) draw(y + height);
    if (y > height - 40) draw(y - height);
    void ctx;
  }

  private makePathTexture(): THREE.CanvasTexture {
    const W = 256;
    const H = 640;
    const [canvas, ctx] = this.canvas(W, H);
    const r = this.rng;
    ctx.fillStyle = '#463a2c';
    ctx.fillRect(0, 0, W, H);
    // Mottled earth
    for (let i = 0; i < 900; i += 1) {
      const x = r() * W;
      const y = r() * H;
      const s = 2 + r() * 10;
      const light = r() < 0.5;
      ctx.fillStyle = light ? `rgba(120,100,76,${0.05 + r() * 0.12})` : `rgba(20,16,12,${0.08 + r() * 0.16})`;
      this.wrapped(ctx, H, y, (yy) => {
        ctx.beginPath();
        ctx.ellipse(x, yy, s, s * (0.5 + r() * 0.6), r() * 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    // Worn tracks down each lane (lighter, packed earth)
    const laneCenters = [W * 0.5 - (W / (PATH_HALF * 2 + 0.6)) * LANE_WIDTH, W * 0.5, W * 0.5 + (W / (PATH_HALF * 2 + 0.6)) * LANE_WIDTH];
    for (const cx of laneCenters) {
      const grad = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0);
      grad.addColorStop(0, 'rgba(150,126,92,0)');
      grad.addColorStop(0.5, 'rgba(150,126,92,0.16)');
      grad.addColorStop(1, 'rgba(150,126,92,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - 30, 0, 60, H);
    }
    // Lane dividers: rows of pale pebbles between lanes (moonlit, readable)
    for (const lx of [(laneCenters[0] + laneCenters[1]) / 2, (laneCenters[1] + laneCenters[2]) / 2]) {
      for (let y = 6; y < H; y += 26) {
        ctx.fillStyle = `rgba(190,205,220,${0.22 + r() * 0.12})`;
        ctx.beginPath();
        ctx.ellipse(lx + (r() - 0.5) * 4, y + (r() - 0.5) * 6, 3 + r() * 2, 2 + r() * 1.5, r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Fallen leaves and pebbles
    for (let i = 0; i < 140; i += 1) {
      const x = r() * W;
      const y = r() * H;
      const leaf = r() < 0.6;
      ctx.fillStyle = leaf ? `rgba(${110 + r() * 60},${60 + r() * 30},${30 + r() * 20},0.55)` : 'rgba(150,150,140,0.45)';
      this.wrapped(ctx, H, y, (yy) => {
        ctx.beginPath();
        ctx.ellipse(x, yy, leaf ? 4 : 2.5, leaf ? 2 : 2, r() * 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    // Darker, mossy edges
    const edge = ctx.createLinearGradient(0, 0, W, 0);
    edge.addColorStop(0, 'rgba(20,34,24,0.95)');
    edge.addColorStop(0.07, 'rgba(20,34,24,0.0)');
    edge.addColorStop(0.93, 'rgba(20,34,24,0.0)');
    edge.addColorStop(1, 'rgba(20,34,24,0.95)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, W, H);
    return this.texture(canvas);
  }

  private makeFloorTexture(): THREE.CanvasTexture {
    const W = 512;
    const H = 128;
    const [canvas, ctx] = this.canvas(W, H);
    const r = this.rng;
    ctx.fillStyle = '#14251d';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i += 1) {
      const x = r() * W;
      const y = r() * H;
      const s = 1 + r() * 5;
      ctx.fillStyle = r() < 0.5 ? `rgba(40,70,48,${0.2 + r() * 0.3})` : `rgba(6,12,10,${0.2 + r() * 0.3})`;
      this.wrapped(ctx, H, y, (yy) => {
        ctx.beginPath();
        ctx.ellipse(x, yy, s * 1.6, s, r() * 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    const tex = this.texture(canvas);
    tex.repeat.set(4, 1);
    return tex;
  }

  private makeMoonTexture(): THREE.CanvasTexture {
    const S = 128;
    const [canvas, ctx] = this.canvas(S, S);
    const g = ctx.createRadialGradient(S * 0.45, S * 0.42, 4, S / 2, S / 2, S * 0.48);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.85, 'rgba(225,236,255,1)');
    g.addColorStop(0.97, 'rgba(200,220,255,0.6)');
    g.addColorStop(1, 'rgba(200,220,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S * 0.48, 0, Math.PI * 2);
    ctx.fill();
    const craters: Array<[number, number, number]> = [
      [0.38, 0.4, 0.09],
      [0.6, 0.33, 0.06],
      [0.55, 0.62, 0.11],
      [0.33, 0.66, 0.05],
      [0.68, 0.55, 0.04],
    ];
    for (const [cx, cy, cr] of craters) {
      ctx.fillStyle = 'rgba(150,170,205,0.35)';
      ctx.beginPath();
      ctx.arc(cx * S, cy * S, cr * S, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private makeTreelineTexture(seed: number): THREE.CanvasTexture {
    const W = 1024;
    const H = 128;
    const [canvas, ctx] = this.canvas(W, H);
    let s = seed;
    const r = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, H - 34, W, 34);
    for (let x = -10; x < W + 10; x += 6 + r() * 10) {
      const h = 30 + r() * 60;
      const w = 8 + r() * 12;
      ctx.beginPath();
      ctx.moveTo(x - w, H - 30);
      ctx.lineTo(x, H - 30 - h);
      ctx.lineTo(x + w, H - 30);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
  }
}

/**
 * One pine tier: a skirt of drooping needle points (star-shaped rim) rising to
 * an apex. Reads as layered boughs instead of a smooth cone.
 */
function pineTier(radius: number, height: number, points: number, droop: number, seed: number): THREE.BufferGeometry {
  const ring: THREE.Vector3[] = [];
  const n = points * 2;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + seed * 0.37;
    const tip = i % 2 === 0;
    const r = radius * (tip ? 1 + Math.sin(i * 2.3 + seed) * 0.08 : 0.62);
    const y = tip ? -droop * (0.8 + 0.2 * Math.sin(i * 1.7 + seed)) : 0.05;
    ring.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const inner: THREE.Vector3[] = ring.map((p, i) => new THREE.Vector3(p.x * 0.45, height * 0.38 + (i % 2 ? 0.04 : 0), p.z * 0.45));
  const apex = new THREE.Vector3(Math.sin(seed) * 0.04, height, Math.cos(seed) * 0.04);
  const pos: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    tri(ring[i], inner[i], ring[j]);
    tri(ring[j], inner[i], inner[j]);
    tri(inner[i], apex, inner[j]);
    // underside so the droop reads from below
    tri(ring[j], new THREE.Vector3(0, -droop * 0.2, 0), ring[i]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Fan of fern fronds (bent blades) for verge bushes. */
function fernFan(count: number, length: number, color: string, seed: number): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + seed;
    const blade = new THREE.PlaneGeometry(0.16, length, 1, 3);
    const p = blade.getAttribute('position') as THREE.BufferAttribute;
    for (let v = 0; v < p.count; v += 1) {
      const t = (p.getY(v) + length / 2) / length;
      p.setX(v, p.getX(v) * (1 - t * 0.85));
      p.setZ(v, t * t * 0.35);
      p.setY(v, t * length);
    }
    blade.rotateX(-0.9).rotateY(a);
    const front = paint(blade, color, 0.15, seed + i, SURF.leaf);
    out.push(front, flipWinding(front.clone()));
  }
  return out;
}

/** Reverse triangle winding (and normals) so thin cards read from both sides. */
function flipWinding(g: THREE.BufferGeometry): THREE.BufferGeometry {
  for (const name of Object.keys(g.attributes)) {
    const attr = g.getAttribute(name) as THREE.BufferAttribute;
    const size = attr.itemSize;
    const arr = attr.array as Float32Array;
    for (let t = 0; t < attr.count; t += 3) {
      for (let k = 0; k < size; k += 1) {
        const a = (t + 1) * size + k;
        const b = (t + 2) * size + k;
        const tmp = arr[a];
        arr[a] = arr[b];
        arr[b] = tmp;
      }
    }
  }
  const n = g.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i < n.count; i += 1) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
}

/** Clump of crossed grass blades (both faces). */
function grassTuft(count: number, height: number, color: string, seed: number): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI + seed;
    const h = height * (0.7 + ((i * 37 + seed) % 7) * 0.06);
    const blade = new THREE.BufferGeometry();
    const lean = 0.12 + (i % 3) * 0.06;
    blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.05, 0, 0, 0.05, 0, 0, lean, h, 0.04], 3));
    blade.computeVertexNormals();
    blade.rotateY(a).translate(Math.cos(a * 3) * 0.12, 0, Math.sin(a * 2) * 0.12);
    const front = paint(blade, color, 0.2, seed + i, SURF.leaf);
    out.push(front, flipWinding(front.clone()));
  }
  return out;
}

