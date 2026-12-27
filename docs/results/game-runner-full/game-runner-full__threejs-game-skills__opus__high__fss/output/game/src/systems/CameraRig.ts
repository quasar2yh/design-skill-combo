import * as THREE from 'three';
import { CAMERA_BACK, CAMERA_HEIGHT, CAMERA_LANE_DAMPING, FOV_MAX, FOV_MIN, MAX_SPEED, SHAKE_TIME, START_SPEED } from '../game/config';

function noise(t: number, seed: number): number {
  return Math.sin(t * 1.7 + seed * 12.3) * 0.6 + Math.sin(t * 3.1 + seed * 4.1) * 0.4;
}

/**
 * Third-person chase camera: 6 m behind, 3 m up, damped lane follow, FOV
 * widening with speed, short hit shake that decays over 0.25 s.
 */
export class CameraRig {
  private x = 0;
  private y = CAMERA_HEIGHT;
  private fov = FOV_MIN;
  private shakeTime = 0;
  private shakeAmp = 0;
  private time = 0;
  private fovKick = 0;
  private pushZ = 0;
  reducedMotion = false;

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  snap(foxX: number): void {
    this.x = foxX * 0.85;
    this.y = CAMERA_HEIGHT;
    this.fov = this.baseFov();
    this.shakeTime = 0;
    this.fovKick = 0;
    this.pushZ = 0;
    this.apply(0, 0);
  }

  shake(amplitude = 0.32): void {
    this.shakeTime = SHAKE_TIME;
    this.shakeAmp = amplitude;
  }

  /** Positive widens (speed rush), negative narrows (impact punch-in). */
  kick(degrees: number): void {
    this.fovKick = THREE.MathUtils.clamp(this.fovKick + degrees, -8, 8);
  }

  /** Short positional jolt along the view axis (negative = towards the fox). */
  push(metres: number): void {
    if (!this.reducedMotion) this.pushZ = THREE.MathUtils.clamp(this.pushZ + metres, -0.8, 0.8);
  }

  update(dt: number, foxX: number, foxY: number, speed: number): void {
    this.time += dt;
    // Exponential damping → the camera trails the lane switch slightly.
    const k = 1 - Math.exp(-CAMERA_LANE_DAMPING * dt);
    this.x += (foxX * 0.85 - this.x) * k;
    const ky = 1 - Math.exp(-5 * dt);
    this.y += (CAMERA_HEIGHT + foxY * 0.35 - this.y) * ky;

    const speedT = THREE.MathUtils.clamp((speed - START_SPEED) / (MAX_SPEED - START_SPEED), 0, 1);
    const targetFov = this.baseFov() + (FOV_MAX - FOV_MIN) * speedT;
    this.fov += (targetFov - this.fov) * (1 - Math.exp(-3 * dt));
    this.fovKick *= Math.exp(-dt / 0.22);
    this.pushZ *= Math.exp(-dt / 0.12);

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    this.apply(foxX, foxY);
  }

  /** 60° on landscape; portrait screens widen so all three lanes stay in view. */
  private baseFov(): number {
    const aspect = Math.max(0.3, this.camera.aspect);
    const portraitFov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(27)) / aspect));
    return THREE.MathUtils.clamp(portraitFov, FOV_MIN, 84);
  }

  private apply(foxX: number, foxY: number): void {
    const cam = this.camera;
    cam.position.set(this.x, this.y, CAMERA_BACK + this.pushZ);
    cam.lookAt(this.x * 0.6 + foxX * 0.25, 1.05 + foxY * 0.2, -7);
    if (this.shakeTime > 0 && !this.reducedMotion) {
      const s = this.shakeTime / SHAKE_TIME;
      const amp = this.shakeAmp * s * s;
      const t = this.time * 38;
      cam.position.x += noise(t, 1) * amp;
      cam.position.y += noise(t, 2) * amp * 0.7;
      cam.rotation.z += noise(t, 3) * amp * 0.12;
    }
    const fov = this.fov + this.fovKick;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }

  get currentFov(): number {
    return this.camera.fov;
  }
}
