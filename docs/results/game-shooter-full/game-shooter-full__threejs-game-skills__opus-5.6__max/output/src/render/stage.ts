import * as THREE from 'three';
import { CFG } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import type { Quality } from '../core/quality.ts';
import { HOVER } from './drones.ts';

const PITCH = (CFG.camera.pitchDeg * Math.PI) / 180;
const damp = (tau: number, dt: number): number => 1 - Math.exp(-dt / Math.max(1e-4, tau));
const smooth = (t: number): number => t * t * (3 - 2 * t);

export interface ViewFrame {
  /** 화면 좌표(CSS px)와 화면 안에 있는지 */
  x: number;
  y: number;
  inside: boolean;
}

/** 장면, 조명, 카메라. 시작 화면의 낮은 구도에서 게임 구도로 내려다보며 이어진다 */
export class Stage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(CFG.camera.fov, 1, 0.5, 140);
  /** 0 = 시작 화면 구도, 1 = 게임 구도 */
  blend = 0;
  /** 1보다 작으면 다가간다(게임 오버·승리) */
  zoom = 1;
  /** 결과 화면에서 로봇을 화면 한쪽으로 옮긴다(m) */
  panX = 0;
  panZ = 0;
  /** 화면 중심을 peekAt 쪽으로 옮기는 비율 0–1. 보스가 들어올 때와 터질 때 쓴다 */
  peek = 0;
  readonly peekAt = new THREE.Vector2();
  shakeScale = 1;
  /** 승리하면 정거장 조명이 다시 들어온다(0–1) */
  relight = 0;

  private trauma = 0;
  private time = 0;
  private aspect = 1;
  private width = 1;
  private height = 1;
  private fit = 1;
  private readonly focus = new THREE.Vector2(0, 6);
  private readonly lead = new THREE.Vector2();
  private readonly kick = new THREE.Vector2();
  private readonly viewProj = new THREE.Matrix4();
  private readonly ray = new THREE.Raycaster();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -HOVER);
  private readonly ndc = new THREE.Vector2();
  private readonly v = new THREE.Vector3();
  private readonly playPos = new THREE.Vector3();
  private readonly playAt = new THREE.Vector3();
  private readonly titlePos = new THREE.Vector3();
  private readonly titleAt = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly sun: THREE.DirectionalLight;
  private readonly fill: THREE.DirectionalLight;
  private readonly hemi: THREE.HemisphereLight;
  private readonly renderer: THREE.WebGLRenderer;
  private environment: THREE.Texture | null = null;
  private sky = 0.6;

  constructor(renderer: THREE.WebGLRenderer, quality: Quality) {
    this.renderer = renderer;
    this.scene.background = null;
    this.scene.fog = new THREE.Fog('#04060a', 36, 84);

    this.hemi = new THREE.HemisphereLight();
    this.sun = new THREE.DirectionalLight('#e6edfa', 3.1);
    this.sun.position.set(-13, 24, -7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(quality.shadowSize);
    const c = this.sun.shadow.camera;
    c.left = -25;
    c.right = 25;
    c.top = 25;
    c.bottom = -25;
    c.near = 4;
    c.far = 56;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.035;
    this.sun.shadow.radius = 2.2;
    // 카메라 쪽 보조광: 카메라를 향한 면이 새까맣게 죽지 않게 한다. 시작 화면에서는 더 밝게 비춘다
    this.fill = new THREE.DirectionalLight('#ffeedd', 0.5);
    this.fill.position.set(-7, 8, 16);
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fill);

    this.scene.environmentIntensity = 0.5;
    this.setReflections(quality.reflections);
  }

  /** 금속에 비치는 환경을 켜고 끈다. 끄면 하늘빛을 올려 금속이 검게 죽지 않게 한다 */
  setReflections(on: boolean): void {
    if (on) this.environment ??= this.bakeEnvironment(this.renderer);
    this.scene.environment = on ? this.environment : null;
    this.hemi.color.set(on ? '#aab4c6' : '#b9c6e0');
    this.hemi.groundColor.set(on ? '#17181b' : '#3a3540');
    this.sky = on ? 0.6 : 2.2;
  }

  /** 금속에 비칠 작은 환경: 위쪽의 차가운 조명판, 옆의 붉은 비상등과 푸른 반응로 빛 */
  private bakeEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
    const room = new THREE.Scene();
    const add = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, power: number): void => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      room.add(mesh);
    };
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(24, 14, 24),
      new THREE.MeshBasicMaterial({ color: '#0b0e14', side: THREE.BackSide }),
    );
    room.add(shell);
    add(9, 0.2, 3.2, -4, 6.6, -4, '#dbe8ff', 7);
    add(3, 0.2, 9, 6, 6.6, 2, '#b9cdf5', 3.4);
    add(0.2, 1.4, 16, -11.6, 1.4, 0, '#ff2f45', 2.6);
    add(0.2, 1.4, 16, 11.6, 1.4, 0, '#ff2f45', 1.6);
    add(16, 1.2, 0.2, 0, 1, 11.6, '#2f6dff', 2.8);
    add(12, 1.2, 0.2, 0, 2.2, -11.6, '#8fb0ff', 1.8);
    // three.js가 가진 PMREM 셰이더는 윈도우에서 해가 없는 정밀도 경고(X4122)를 콘솔에 남긴다. 이 셰이더를 만들 때만 검사를 끈다
    const check = renderer.debug.checkShaderErrors;
    renderer.debug.checkShaderErrors = false;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const target = pmrem.fromScene(room, 0.035);
    pmrem.dispose();
    renderer.debug.checkShaderErrors = check;
    room.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    return target.texture;
  }

  resize(width: number, height: number, touch: boolean): void {
    this.width = width;
    this.height = height;
    this.aspect = width / height;
    this.camera.aspect = this.aspect;
    // 세로 화면에서는 좌우가 최소 15m는 보이도록 물러나고, 가로로 누인 휴대폰에서는 조금 다가간다
    const seen = 2 * (CFG.camera.height / Math.sin(PITCH)) * Math.tan((CFG.camera.fov * Math.PI) / 360) * this.aspect;
    this.fit = seen < 15 ? 15 / seen : touch && this.aspect > 1.4 ? 0.86 : 1;
    this.camera.updateProjectionMatrix();
  }

  addTrauma(amount: number): void {
    this.trauma = Math.min(1, Math.max(this.trauma, amount) + amount * 0.18);
  }

  /** 총을 쏠 때 화면이 반대쪽으로 아주 살짝 밀린다 */
  addKick(dx: number, dz: number, amount: number): void {
    this.kick.x -= dx * amount;
    this.kick.y -= dz * amount;
  }

  snap(sim: Sim): void {
    this.focus.set(sim.player.x, sim.player.z);
    this.lead.set(0, 0);
    this.trauma = 0;
    this.kick.set(0, 0);
    this.peek = 0;
    this.zoom = 1;
    this.panX = 0;
    this.panZ = 0;
  }

  update(sim: Sim, realDt: number): void {
    this.time += realDt;
    const p = sim.player;
    const C = CFG.camera;

    const leadScale = Math.min(1, p.aimDist / 6);
    const kLead = damp(C.leadTau, realDt);
    this.lead.x += (p.aimX * C.lead * leadScale - this.lead.x) * kLead;
    this.lead.y += (p.aimZ * C.lead * leadScale - this.lead.y) * kLead;
    const k = damp(C.followTau, realDt);
    this.focus.x += (p.x - this.focus.x) * k;
    this.focus.y += (p.z - this.focus.y) * k;
    this.kick.multiplyScalar(Math.exp(-realDt * 16));

    let fx = this.focus.x + this.lead.x + this.kick.x;
    let fz = this.focus.y + this.lead.y + C.southBias + this.kick.y;
    if (this.peek > 0) {
      fx += (this.peekAt.x - fx) * this.peek;
      fz += (this.peekAt.y - fz) * this.peek;
    }

    fx += this.panX;
    fz += this.panZ;
    const h = C.height * this.fit * this.zoom;
    this.playAt.set(fx, 0, fz);
    this.playPos.set(fx, h, fz + h / Math.tan(PITCH));

    // 시작 화면: 로봇 앞에서 낮게 올려다보고, 뒤로 반응로가 보인다
    const sway = Math.sin(this.time * 0.35) * 0.12;
    const portrait = this.aspect < 0.9;
    if (portrait) {
      // 세로 화면은 아래쪽 절반이 글자 자리다. 내려다보며 로봇과 반응로를 위쪽 절반에 둔다
      this.titlePos.set(p.x + 0.9 + sway, 3.3, p.z + 7);
      this.titleAt.set(p.x + 0.05, -1.35, p.z - 1);
    } else {
      const spread = Math.min(1, (this.aspect - 0.9) / 0.9);
      this.titlePos.set(p.x - 1.5 + sway, 1.75, p.z + 5.6);
      this.titleAt.set(p.x - 0.9 - spread * 0.85, 1.32, p.z - 1);
    }

    const t = smooth(THREE.MathUtils.clamp(this.blend, 0, 1));
    this.camera.position.lerpVectors(this.titlePos, this.playPos, t);
    this.v.lerpVectors(this.titleAt, this.playAt, t);
    this.camera.fov = THREE.MathUtils.lerp(portrait ? 50 : 40, C.fov, t);
    this.camera.updateProjectionMatrix();
    this.fill.intensity = THREE.MathUtils.lerp(1.9, 0.5, t) + this.relight * 0.9;
    this.sun.intensity = 3.1 + this.relight * 2.3;
    this.hemi.intensity = this.sky + this.relight * 0.9;
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(this.v);

    // 흔들림: 세기의 제곱을 쓰므로 작은 흔들림은 거의 느껴지지 않고 큰 흔들림만 강하다
    this.trauma = Math.max(0, this.trauma - realDt * 1.75);
    const s = this.trauma * this.trauma * this.shakeScale;
    if (s > 1e-4) {
      this.camera.updateMatrixWorld();
      this.right.setFromMatrixColumn(this.camera.matrixWorld, 0);
      this.up.setFromMatrixColumn(this.camera.matrixWorld, 1);
      const w = this.time * 31;
      const nx = Math.sin(w * 1.3) * 0.6 + Math.sin(w * 2.17 + 1.7) * 0.4;
      const ny = Math.sin(w * 1.61 + 0.6) * 0.6 + Math.sin(w * 2.63 + 2.9) * 0.4;
      this.camera.position.addScaledVector(this.right, nx * s * 1.05).addScaledVector(this.up, ny * s * 1.05);
      this.camera.rotateZ(Math.sin(w * 0.9 + 4) * s * 0.022);
    }
    this.camera.updateMatrixWorld();
    this.viewProj.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
  }

  /** 화면 좌표(CSS px)가 가리키는 탄 높이의 월드 좌표 */
  pick(x: number, y: number, out: { x: number; z: number }): void {
    this.ndc.set((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    if (this.ray.ray.intersectPlane(this.plane, this.v)) {
      out.x = this.v.x;
      out.z = this.v.z;
    }
  }

  project(x: number, y: number, z: number, out: ViewFrame): ViewFrame {
    this.v.set(x, y, z).applyMatrix4(this.viewProj);
    out.x = (this.v.x * 0.5 + 0.5) * this.width;
    out.y = (-this.v.y * 0.5 + 0.5) * this.height;
    out.inside = this.v.z < 1 && Math.abs(this.v.x) < 1 && Math.abs(this.v.y) < 1;
    return out;
  }

  /** margin(m)만큼 화면을 넓히거나(양수) 좁혀서(음수) 안에 있는지 본다 */
  isOnScreen(x: number, z: number, margin: number): boolean {
    const e = this.viewProj.elements;
    const w = e[3] * x + e[7] * HOVER + e[11] * z + e[15];
    if (w <= 0) return false;
    const nx = (e[0] * x + e[4] * HOVER + e[8] * z + e[12]) / w;
    const ny = (e[1] * x + e[5] * HOVER + e[9] * z + e[13]) / w;
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const my = margin / (w * tan);
    const mx = my / this.aspect;
    return Math.abs(nx) < 1 + mx && Math.abs(ny) < 1 + my;
  }

  /** 상자 테스트에 쓰는 현재 초점 */
  get focusPoint(): THREE.Vector2 {
    return this.focus;
  }
}
