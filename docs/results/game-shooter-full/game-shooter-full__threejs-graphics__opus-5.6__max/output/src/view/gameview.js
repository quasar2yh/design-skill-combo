// 화면 표현을 한데 묶습니다. main.js는 이 클래스 하나만 다룹니다.

import * as THREE from 'three';
import { clamp, damp } from '../util.js';
import { BossView } from './boss.js';
import { Drones } from './drones.js';
import { Effects } from './effects.js';
import { Markers } from './markers.js';
import { shared } from './materials.js';
import { Projectiles } from './projectiles.js';
import { CameraRig } from './rig.js';
import { Robot } from './robot.js';
import { Stage } from './stage.js';

export class GameView {
  constructor(canvas, world, { quality, font }) {
    this.world = world;
    this.stage = new Stage(canvas, world, { quality, font });
    this.rig = new CameraRig(this.stage.camera, world.view);
    const scene = this.stage.scene;
    this.robot = new Robot(scene);
    this.drones = new Drones(scene);
    this.bossView = new BossView(scene);
    this.projectiles = new Projectiles(scene);
    this.effects = new Effects({ scene, stage: this.stage, rig: this.rig, robot: this.robot, bossView: this.bossView, world, reduced: quality !== 'high' });
    this.markers = new Markers(this.stage.overlay);
    this.mood = 0; // -1 패배(반응로가 꺼져 감), +1 승리(비상등이 잦아듦)
    this.moodTarget = 0;
    world.on('reset', () => this.reset());
    world.on('lost', () => (this.moodTarget = -1));
    world.on('bossGone', () => (this.moodTarget = 1));
  }

  /**
   * 첫 등장 때 멈칫거리지 않도록, 숨어 있는 것까지 모두 한 번 그려 셰이더를 미리 준비합니다.
   * 불러오는 화면 뒤에서 실행됩니다.
   */
  async warmup() {
    const { renderer, scene, camera, post } = this.stage;
    const undo = [];
    scene.traverse((o) => {
      const { visible, count, frustumCulled } = o;
      const instances = o.geometry?.isInstancedBufferGeometry ? o.geometry.instanceCount : null;
      undo.push(() => {
        o.visible = visible;
        o.frustumCulled = frustumCulled;
        if (count !== undefined) o.count = count;
        if (instances !== null) o.geometry.instanceCount = instances;
      });
      o.visible = true;
      if (!o.isMesh) return;
      o.frustumCulled = false;
      if (count === 0) o.count = 1;
      if (instances === 0) o.geometry.instanceCount = 1;
    });
    this.rig.update(0, this.world.player, 0);
    renderer.setRenderTarget(post.target);
    if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, camera);
    else renderer.compile(scene, camera);
    renderer.setRenderTarget(null);
    this.stage.render();
    undo.forEach((fn) => fn());
  }

  reset() {
    this.robot.reset();
    this.drones.clear();
    this.bossView.reset();
    this.effects.clear();
    this.moodTarget = 0;
    this.stage.alarm = 0;
  }

  resize(width, height) {
    this.stage.resize(width, height);
  }

  /**
   * 시작 화면 구도. 가로 화면은 로봇을 글자 오른쪽에 세웁니다.
   * 세로 화면은 제목 묶음과 조작 안내 사이의 빈 자리(gap, 화면 높이에 대한 비율)에 맞춰 세웁니다.
   */
  composeTitle(aspect, gap) {
    const p = this.world.player;
    if (aspect >= 1.15) {
      // 화면이 넓을수록 로봇을 더 오른쪽으로 보내 글자 자리를 비웁니다.
      const side = 0.95 + Math.max(0, aspect - 1.78) * 1.1;
      this.rig.setTitlePose(new THREE.Vector3(p.x + 0.55, 1.32, p.z + 4.55), new THREE.Vector3(p.x - side, 1.38, p.z), 33);
      return;
    }
    const fov = 44;
    const eye = 1.5;
    const half = Math.tan((fov * Math.PI) / 360);
    const foot = gap.bottom - 0.025; // 바퀴 끝이 올 높이
    // 5.6m 앞에서 로봇은 화면 높이의 36%를 차지합니다. 자리가 좁으면 그만큼 뒤로 물러납니다.
    const back = 5.6 * clamp(0.36 / Math.max(0.01, foot - gap.top), 1, 1.35);
    const pitch = Math.atan((foot - 0.5) * 2 * half) - Math.atan(eye / (back - 0.5));
    this.rig.setTitlePose(new THREE.Vector3(p.x + 0.16 * back, eye, p.z + back), new THREE.Vector3(p.x, eye + Math.tan(pitch) * back, p.z), fov);
  }

  /**
   * dt: 시뮬레이션과 같은 시간(히트스톱 때 0), fxDt: 파티클 시간, realDt: 실제 시간
   */
  update(dt, fxDt, realDt, { idle = false, aim = 1 } = {}) {
    const w = this.world;
    this.stage.update(realDt);
    this.mood = damp(this.mood, this.moodTarget, this.moodTarget < 0 ? 1.1 : 1.6, realDt);
    const m = this.mood;
    if (m < -0.01) {
      // 패배: 반응로가 깜빡이며 어두워지고 비상등만 남습니다.
      const f = 1 + m * (0.74 + 0.16 * Math.sin(this.stage.time * 31) * Math.sin(this.stage.time * 7.7));
      shared.uReactor.value *= f;
    } else if (m > 0.01) {
      // 승리: 붉은빛이 물러나고 푸른빛이 갑판을 채웁니다.
      shared.uReactor.value *= 1 + 0.55 * m;
      shared.uBeaconMix.value.multiplyScalar(1 - 0.86 * m);
    }
    this.robot.update(dt, w.player, { idle });
    this.drones.update(dt, w.enemies);
    this.bossView.update(dt, w.boss, w.player);
    this.projectiles.update(w);
    this.effects.update(fxDt, realDt);
    this.rig.update(realDt, w.player, aim);
    this.markers.update(w, this.stage.width, this.stage.height, this.stage.time);
  }

  render() {
    this.stage.render();
  }
}
