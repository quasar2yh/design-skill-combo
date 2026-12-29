import * as THREE from 'three';
import { PALETTE } from '../config';

const SHADOW_SPAN = 25;

/** 달빛(그림자) · 하늘빛 · 카메라 쪽 보조광 · 여우 꼬리빛 */
export class Lights {
  readonly group = new THREE.Group();
  readonly tail = new THREE.PointLight(PALETTE.firefly, 4.2, 7.5, 1.6);
  private readonly moon = new THREE.DirectionalLight('#cfe0ff', 2.5);
  private readonly direction = new THREE.Vector3(-0.5, 0.78, -0.7).normalize();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly focus = new THREE.Vector3();

  constructor(shadowSize: number) {
    const sky = new THREE.HemisphereLight('#6283c4', '#182a24', 1.15);
    const fill = new THREE.DirectionalLight('#86a5ea', 0.62);
    fill.position.set(4, 6, 9);

    const shadow = this.moon.shadow;
    this.moon.castShadow = true;
    shadow.mapSize.set(shadowSize, shadowSize);
    shadow.camera.left = -SHADOW_SPAN;
    shadow.camera.right = SHADOW_SPAN;
    shadow.camera.top = SHADOW_SPAN;
    shadow.camera.bottom = -SHADOW_SPAN;
    shadow.camera.near = 1;
    shadow.camera.far = 95;
    shadow.bias = -0.0006;
    shadow.normalBias = 0.035;
    shadow.radius = 2.4;

    this.right.crossVectors(new THREE.Vector3(0, 1, 0), this.direction).normalize();
    this.up.crossVectors(this.direction, this.right).normalize();
    this.group.add(sky, fill, this.moon, this.moon.target, this.tail);
  }

  /** 그림자 영역을 여우 앞쪽에 맞추되, 그림자맵 픽셀 단위로만 움직여 가장자리가 떨리지 않게 한다. */
  follow(playerZ: number): void {
    const focus = this.focus.set(0, 0, playerZ - 15);
    const texel = (SHADOW_SPAN * 2) / this.moon.shadow.mapSize.x;
    const alongRight = focus.dot(this.right);
    const alongUp = focus.dot(this.up);
    focus.addScaledVector(this.right, Math.round(alongRight / texel) * texel - alongRight);
    focus.addScaledVector(this.up, Math.round(alongUp / texel) * texel - alongUp);
    this.moon.target.position.copy(focus);
    this.moon.position.copy(focus).addScaledVector(this.direction, 48);
  }

  setShadowSize(size: number): void {
    const shadow = this.moon.shadow;
    if (shadow.mapSize.x === size) return;
    shadow.mapSize.set(size, size);
    shadow.map?.dispose();
    shadow.map = null;
  }

  dispose(): void {
    this.moon.shadow.dispose();
  }
}
