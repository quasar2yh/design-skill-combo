/**
 * 카메라. 시작 화면(낮은 옆모습), 추격, 결말 세 가지 구도가 있다.
 * 구도가 바뀔 때는 떠나는 순간의 자세를 붙잡아 두고 한 번만 보간한다.
 */
import * as THREE from 'three';
import { clamp, damp, lerp, smoothstep } from '../core/math.js';

const DEG = Math.PI / 180;

export class CameraRig {
  constructor() {
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.12, 420);
    this.mode = 'title';
    this.pose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 45 };
    this.from = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 45, s: 0 };
    this.blend = 1;
    this.blendTime = 1;
    this.trauma = 0;
    this.x = 0;
    this.lookX = 0;
    this.y = 0;
    this.roll = 0;
    this.kick = 0; // 꼬리를 얻으면 카메라가 잠깐 물러난다
    this.recoil = 0;
    this.clock = 0;
    this.look = new THREE.Vector3();
    this.matrix = new THREE.Matrix4();
    this.aspect = 1;
  }

  resize(width, height) {
    this.aspect = width / height;
  }

  /** 다른 구도로 넘어간다. seconds가 0이면 바로 바뀐다. */
  go(mode, seconds, s) {
    this.mode = mode;
    this.blend = seconds > 0 ? 0 : 1;
    this.blendTime = Math.max(seconds, 1e-3);
    this.from.position.copy(this.pose.position);
    this.from.quaternion.copy(this.pose.quaternion);
    this.from.fov = this.pose.fov;
    this.from.s = s;
  }

  shake(amount) {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  /** 세로로 긴 화면에서도 세 갈래 길이 모두 들어오게 화각을 넓힌다. */
  fit(fov, minHorizontal) {
    const byWidth = 2 * Math.atan(Math.tan((minHorizontal * DEG) / 2) / this.aspect) / DEG;
    return clamp(Math.max(fov, byWidth), fov, 96);
  }

  target(state, out) {
    const { position, look } = out;
    const portrait = this.aspect < 0.95;
    if (this.mode === 'title') {
      const sway = Math.sin(this.clock * 0.21) * 0.1;
      if (portrait) {
        position.set(sway, 0.95, 6.3);
        look.set(0, 1.9, 0);
        out.fov = this.fit(50, 36);
      } else {
        // 창이 좁아져도 오른쪽 꼬리 끝까지 화면에 담는다.
        position.set(-1.5 + sway, 0.8 + Math.sin(this.clock * 0.17) * 0.03, 4.75);
        look.set(-0.88, 1.29, 0);
        out.fov = this.fit(40, 65.8);
      }
      out.roll = 0;
      return;
    }
    const fast = clamp((state.speed - 13) / 20, 0, 1);
    const back = (portrait ? 5.7 : 4.95) - fast * 0.25 + this.kick;
    position.set(this.x, 2.42 + this.y, back);
    look.set(this.lookX, 0.98 + this.y * 0.7, -6);
    out.fov = this.fit(lerp(57, 69, fast), 62);
    out.roll = this.roll;
    if (this.mode === 'ending') {
      // 흩어진 여우불을 따라 달을 올려다본다.
      position.y += 0.5;
      position.z += 1.1;
      look.set(this.lookX * 0.3, 4.2, -14);
      out.fov = this.fit(54, 56);
    }
  }

  update(dt, state) {
    this.clock += dt;
    this.x = damp(this.x, state.x * 0.62, 9, dt);
    this.lookX = damp(this.lookX, state.x * 0.8, 7, dt);
    this.y = damp(this.y, state.y * 0.34, 10, dt);
    this.roll = damp(this.roll, -clamp(state.vx / 11, -1, 1) * 0.026, 8, dt);
    this.recoil = damp(this.recoil, 0, 3.4, dt);
    this.kick = damp(this.kick, state.calm ? 0 : this.recoil, 15, dt);
    this.trauma = Math.max(0, this.trauma - dt * 1.7);

    const goal = this.goal ?? (this.goal = { position: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50, roll: 0 });
    this.target(state, goal);
    this.matrix.lookAt(goal.position, goal.look, THREE.Object3D.DEFAULT_UP);
    const { position, quaternion } = this.pose;
    position.copy(goal.position);
    quaternion.setFromRotationMatrix(this.matrix);
    this.pose.fov = goal.fov;
    if (this.blend < 1) {
      this.blend = Math.min(1, this.blend + dt / this.blendTime);
      const k = smoothstep(0, 1, this.blend);
      position.lerpVectors(this.from.position, goal.position, k);
      quaternion.slerpQuaternions(this.from.quaternion, quaternion.clone(), k);
      this.pose.fov = lerp(this.from.fov, goal.fov, k);
    }

    // 흔들림은 궤적과 따로 더해 다음 프레임에 쌓이지 않는다.
    const cam = this.camera;
    const power = state.calm ? 0 : this.trauma * this.trauma;
    const t = this.clock * 31;
    cam.position.set(
      position.x + power * 0.09 * Math.sin(t * 1.13),
      position.y + power * 0.07 * Math.sin(t * 1.37 + 1),
      position.z - state.s,
    );
    cam.quaternion.copy(quaternion);
    cam.rotateZ((state.calm ? 0 : goal.roll) + power * 0.026 * Math.sin(t * 0.93 + 2));
    cam.rotateX(power * 0.018 * Math.sin(t * 1.21 + 4));
    cam.aspect = this.aspect;
    cam.fov = this.pose.fov;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  /** 여우가 있는 깊이에서 화면 가로 절반이 몇 미터인지. 마우스 조작에 쓴다. */
  halfWidthAtFox() {
    const depth = 4.95;
    return Math.tan((this.pose.fov * DEG) / 2) * this.aspect * depth;
  }
}
