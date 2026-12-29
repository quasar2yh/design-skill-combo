import * as THREE from 'three';
import { CAMERA, HIT, SPEED } from '../config';

export interface CameraTarget {
  x: number;
  y: number;
  distance: number;
  speed: number;
}

/** 차선을 옮길 때 카메라가 따라오는 빠르기(1/초). 낮을수록 늦게 따라온다. */
const FOLLOW_X = 7.5;
const FOLLOW_Y = 9;
/** 여우가 옆 차선에 있어도 가운데 길이 보이도록 좌우 이동을 조금 덜 따라간다. */
const FOLLOW_SHARE = 0.84;
const LOOK_AHEAD = 14;
const LOOK_HEIGHT = -0.2;
/** 시작 화면에서 달리는 시점으로 넘어가는 시간(초) */
const INTRO_TIME = 0.95;

const smoother = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
const damp = (from: number, to: number, rate: number, dt: number): number => to + (from - to) * Math.exp(-rate * dt);

/** 3인칭 카메라: 뒤 6m, 높이 3m, 시야각 60° → 72°. 흔들림과 시작 화면 구도도 여기서 만든다. */
export class CameraRig {
  /** 0 = 시작 화면 구도, 1 = 달리는 구도 */
  private blend = 0;
  private playing = false;
  private x = 0;
  private y = 0;
  private fov: number = CAMERA.fovSlow;
  private shakeLeft = 0;
  private shakePower = 0;
  private clock = 0;
  private readonly position = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly titlePosition = new THREE.Vector3();
  private readonly titleLook = new THREE.Vector3();

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  /** 새 판을 시작할 때. fromTitle이면 시작 화면에서 부드럽게 이어진다. */
  begin(fromTitle: boolean): void {
    this.playing = true;
    this.blend = fromTitle ? 0 : 1;
    this.x = 0;
    this.y = 0;
    this.fov = CAMERA.fovSlow;
    this.shakeLeft = 0;
  }

  toTitle(): void {
    this.playing = false;
    this.blend = 0;
    this.x = 0;
    this.y = 0;
    this.shakeLeft = 0;
  }

  shake(power = 1): void {
    this.shakeLeft = HIT.shake;
    this.shakePower = power;
  }

  get shaking(): number {
    return this.shakeLeft;
  }

  update(dt: number, realDt: number, target: CameraTarget): void {
    const { camera } = this;
    this.clock += realDt;
    if (this.playing && this.blend < 1) this.blend = Math.min(1, this.blend + realDt / INTRO_TIME);
    this.x = damp(this.x, target.x * FOLLOW_SHARE, FOLLOW_X, dt);
    this.y = damp(this.y, target.y * 0.2, FOLLOW_Y, dt);

    // 세로 화면(휴대폰)에서는 세 차선이 다 보이도록 조금 더 물러나고 넓게 본다. 가로 화면은 기획서 수치 그대로다.
    const narrow = Math.min(1, Math.max(0, (1.15 - camera.aspect) / 0.7));
    const back = CAMERA.back + narrow * 2.2;
    const height = CAMERA.height + narrow * 1.5;
    const quick = Math.min(1, Math.max(0, (target.speed - SPEED.start) / (SPEED.max - SPEED.start)));
    const wanted = CAMERA.fovSlow + (CAMERA.fovFast - CAMERA.fovSlow) * quick + narrow * 8;
    this.fov = damp(this.fov, wanted, 2.5, dt);

    const z = -target.distance;
    this.position.set(this.x, height + this.y, z + back);
    this.look.set(this.x * 0.94, LOOK_HEIGHT + this.y * 0.8 - narrow * 0.6, z - LOOK_AHEAD);

    let fov = this.fov;
    if (this.blend < 1) {
      // 시작 화면: 앉아서 달을 올려다보는 여우의 비스듬한 뒷모습
      const k = smoother(this.blend);
      const drift = Math.sin(this.clock * 0.23) * 0.12;
      this.titlePosition.set(1.5 - narrow * 0.85 + drift, 1.18 + narrow * 0.5 + Math.sin(this.clock * 0.31) * 0.03, z + 4.7 + narrow * 1.7);
      this.titleLook.set(-0.35 + narrow * 0.3, 0.66 + narrow * 0.5, z - 8);
      this.position.lerpVectors(this.titlePosition, this.position, k);
      this.look.lerpVectors(this.titleLook, this.look, k);
      fov = THREE.MathUtils.lerp(46 + narrow * 12, fov, k);
    }

    let roll = 0;
    if (this.shakeLeft > 0) {
      this.shakeLeft = Math.max(0, this.shakeLeft - realDt);
      const k = this.shakeLeft / HIT.shake;
      const power = k * k * this.shakePower;
      const t = this.clock;
      this.position.x += (Math.sin(t * 91) + 0.6 * Math.sin(t * 143 + 1.7)) * 0.13 * power;
      this.position.y += (Math.sin(t * 107 + 0.6) + 0.6 * Math.sin(t * 167 + 2.4)) * 0.11 * power;
      roll = Math.sin(t * 83 + 1.1) * 0.022 * power;
    }

    camera.position.copy(this.position);
    camera.lookAt(this.look);
    if (roll !== 0) camera.rotateZ(roll);
    if (Math.abs(camera.fov - fov) > 0.001) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }
}
