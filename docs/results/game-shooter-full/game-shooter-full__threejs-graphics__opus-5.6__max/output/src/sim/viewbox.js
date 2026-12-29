// 게임 카메라가 바닥을 어디까지 비추는지 계산합니다.
// 카메라 리그와 시뮬레이션이 같은 식을 쓰므로 "화면 밖에서 등장", "화면 안에서만 조준" 규칙이 실제 화면과 어긋나지 않습니다.

import { CONFIG } from '../config.js';
import { DEG } from '../util.js';

const C = CONFIG.camera;

export class ViewBox {
  constructor() {
    this.pitch = C.pitch * DEG;
    this.sin = Math.sin(this.pitch);
    this.cos = Math.cos(this.pitch);
    this.height = C.height;
    this.back = C.height / Math.tan(this.pitch);
    this.fx = 0;
    this.fz = 0;
    this.scale = 1; // 세로 화면에서 카메라를 뒤로 빼는 배율
    this.setAspect(16 / 9);
  }

  /** 가로가 좁은 화면(휴대폰 세로)에서는 화각과 거리를 넓혀 좌우 시야를 확보합니다. */
  setAspect(aspect) {
    this.aspect = aspect;
    const base = Math.tan((C.fov * DEG) / 2);
    const needHalfWidth = 0.44; // 초점 거리 1m당 필요한 좌우 반폭
    const wide = needHalfWidth / aspect;
    this.tanV = Math.min(Math.max(base, wide), Math.tan(29 * DEG));
    this.tanH = this.tanV * aspect;
    this.scale = Math.max(1, needHalfWidth / this.tanH);
    this.fov = (2 * Math.atan(this.tanV)) / DEG;
  }

  /** 초점을 바닥에서 얼마나(m) 옮겨야 원래 초점이 화면의 (nx, ny) 자리에 오는지. zoom은 카메라 거리 배율 */
  shiftFor(nx, ny, zoom = 1) {
    const dist = (this.height * this.scale * zoom) / this.sin;
    const t = ny * this.tanV;
    const up = (t * dist) / (this.sin - t * this.cos);
    return { x: -nx * this.tanH * (dist + up * this.cos), z: up };
  }

  /** 월드 좌표 → NDC(-1..1). out.x, out.y, out.depth */
  project(x, y, z, out) {
    const rx = x - this.fx;
    const ry = y - this.height * this.scale;
    const rz = z - (this.fz + this.back * this.scale);
    const depth = -ry * this.sin - rz * this.cos;
    const up = ry * this.cos - rz * this.sin;
    const d = Math.max(depth, 0.01);
    out.x = rx / (d * this.tanH);
    out.y = up / (d * this.tanV);
    out.depth = depth;
    return out;
  }

  /** margin > 0이면 화면 안쪽으로 여유를 두고, 음수면 화면 바깥까지 포함합니다. */
  contains(x, z, margin = 0, y = 1) {
    const p = this.project(x, y, z, _p);
    const lim = 1 - margin;
    return p.depth > 0 && Math.abs(p.x) < lim && Math.abs(p.y) < lim;
  }
}

const _p = { x: 0, y: 0, depth: 0 };
