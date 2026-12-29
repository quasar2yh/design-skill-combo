// 카메라 리그: 시작 화면 구도 → 게임 구도(55°, 높이 18m) 전환, 조준 방향 2m 앞보기, 부드러운 추적, 흔들림

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { damp, lerp, saturate } from '../util.js';

const C = CONFIG.camera;
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _up = new THREE.Vector3(0, 1, 0);
const _right = new THREE.Vector3();
const _upv = new THREE.Vector3();

export class CameraRig {
  constructor(camera, view) {
    this.camera = camera;
    this.view = view;
    this.blend = 0; // 0: 시작 화면, 1: 게임
    this.blendTarget = 0;
    this.blendTime = 1.5;
    this.lx = 0;
    this.lz = 0;
    this.amp = 0;
    this.clock = 0;
    this.zoom = 0; // 결과 화면에서 살짝 다가가기
    this.zoomTarget = 0;
    this.ox = 0; // 결과표를 피해 화면을 옮기는 거리(m)
    this.oz = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.title = {
      pos: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
      fov: 34,
    };
    this.game = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
    // 게임 구도의 방향은 고정(정확히 55° 아래)
    _m.lookAt(new THREE.Vector3(0, view.sin, view.cos), new THREE.Vector3(0, 0, 0), _up);
    this.game.quat.setFromRotationMatrix(_m);
  }

  setTitlePose(position, lookAt, fov) {
    this.title.pos.copy(position);
    _m.lookAt(position, lookAt, _up);
    this.title.quat.setFromRotationMatrix(_m);
    this.title.fov = fov;
  }

  /** 플레이어가 화면의 (nx, ny) 자리에 오도록 초점을 비켜 둡니다. (0, 0)이면 가운데 */
  placePlayer(nx, ny) {
    const s = this.view.shiftFor(nx, ny, this.zoomScale(this.zoomTarget));
    this.ox = s.x;
    this.oz = s.z;
  }

  zoomScale(zoom) {
    return 1 - 0.22 * zoom;
  }

  /** 초점을 즉시 플레이어 위치로 */
  snap(player) {
    this.lx = 0;
    this.lz = 0;
    this.view.fx = player.x;
    this.view.fz = player.z;
    this.amp = 0;
  }

  shake(amount, cap = 1) {
    this.amp = Math.min(Math.max(this.amp, cap), this.amp + amount);
  }

  update(dt, player, aimStrength = 1) {
    const v = this.view;
    this.clock += dt;
    // 조준 방향으로 최대 2m 앞을 보여 줍니다.
    const k = player.alive ? C.lookAhead * aimStrength : 0;
    this.lx = damp(this.lx, Math.sin(player.aim) * k + this.ox, C.lookFollow, dt);
    this.lz = damp(this.lz, Math.cos(player.aim) * k + this.oz, C.lookFollow, dt);
    v.fx = damp(v.fx, player.x + this.lx, C.follow, dt);
    v.fz = damp(v.fz, player.z + this.lz, C.follow, dt);

    if (this.blend !== this.blendTarget) {
      const step = dt / this.blendTime;
      this.blend =
        this.blendTarget > this.blend ? Math.min(this.blendTarget, this.blend + step) : Math.max(this.blendTarget, this.blend - step);
    }
    this.zoom = damp(this.zoom, this.zoomTarget, 2.2, dt);

    const cam = this.camera;
    const scale = v.scale * this.zoomScale(this.zoom);
    this.game.pos.set(v.fx, v.height * scale, v.fz + v.back * scale);

    const t = saturate(this.blend);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    cam.position.lerpVectors(this.title.pos, this.game.pos, e);
    cam.quaternion.slerpQuaternions(this.title.quat, this.game.quat, e);
    const fov = lerp(this.title.fov, v.fov, e);

    // 흔들림은 궤적과 분리된 마지막 단계의 변위입니다.
    if (this.amp > 0.0005) {
      const a = this.amp * (this.reduced ? 0.25 : 1);
      const s = this.clock * 30;
      _right.setFromMatrixColumn(cam.matrixWorld, 0);
      _upv.setFromMatrixColumn(cam.matrixWorld, 1);
      const n1 = Math.sin(s * 1.13) * 0.6 + Math.sin(s * 2.31 + 1.7) * 0.4;
      const n2 = Math.sin(s * 1.37 + 0.6) * 0.6 + Math.sin(s * 2.03 + 4.1) * 0.4;
      cam.position.addScaledVector(_right, n1 * a).addScaledVector(_upv, n2 * a);
      _q.setFromAxisAngle(_forward, Math.sin(s * 0.91 + 2.2) * a * 0.035);
      cam.quaternion.multiply(_q);
      this.amp *= Math.exp(-6.2 * dt);
    } else this.amp = 0;

    if (Math.abs(cam.fov - fov) > 1e-4 || cam.aspect !== v.aspect) {
      cam.fov = fov;
      cam.aspect = v.aspect;
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld();
  }
}

const _forward = new THREE.Vector3(0, 0, 1);
