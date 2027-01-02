// 20초 연출. 모든 상태는 시각 t의 함수라서 어느 지점이든 바로 그릴 수 있다.
//
//  0.0 –  3.8  밤바다    결은 물결, 터치 센서는 달. 아직 이어버드인 줄 모른다
//  3.8 – 10.3  한 바퀴   이어버드가 돌며 형태를 보여 주고, 뒤에서 나머지 한 짝이 나온다
// 10.3 – 11.5  나란히    빛줄기가 지나가며 두 짝의 결이 한 줄로 이어진다
// 11.5 – 15.2  드러남    빛이 퍼지며 케이스와 바닥의 물길이 보이고, 카메라가 내려온다
// 15.2 – 20.0  이름      제품과 이름. 빛이 물러나며 처음으로 돌아간다
import { Euler, Quaternion, Vector3 } from 'three';
import { clamp01, mix, ramp, settle, track } from './curve.js';
import { seatPosition } from './product.js';

export const DURATION = 20;
export const CUT = 3.8;
const RAD = Math.PI / 180;

const LYING = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
const turn = (yaw, pitch = 0, roll = 0) =>
  new Quaternion().setFromEuler(new Euler(pitch * RAD, yaw * RAD, roll * RAD, 'YXZ'));

/* ── 밤바다: 플레이트 위쪽 가장자리에서 결을 가로질러 본다 ── */
const seaCam = track([0, [1.7, 14.3, 7.4], 1], [3.8, [-1.3, 12.2, 12.4], 1]);
const seaAim = track([0, [0.2, -2.1, 4.25], 1], [3.8, [-0.2, -2.2, 3.55], 1]);
const seaFocus = track([0, 17.6], [3.8, 17.2]);
const seaSide = track([0, 92, 1], [3.8, 36, 1]); // 물결을 훑는 빛의 위치

/* ── 회전 ── */
const spin = track([3.8, -336, 0.8], [4.9, -306], [7.4, -126], [8.9, -32], [10.3, 0]);
const orbit = track([6.6, 0], [8.8, 12.9]);
const partnerDepth = track([7.0, 95], [8.6, 0]);
const altitude = track([3.8, 60], [9.2, 60], [11.2, 15.9]);

/* ── 카메라: 목표점, 거리, 고도각, 방위각 ── */
const camAim = track(
  [3.8, [0, 60, 0]], [9.2, [0, 60, 0]], [11.2, [0, 16, 1.5]], [12.5, [0, 13, 1.5]], [15.6, [-30, 26, 4]], [20, [-30.5, 26, 4]],
);
const camDist = track([3.8, 84, 1], [7.0, 92], [9.8, 126], [11.3, 128], [13.0, 226], [15.6, 250], [20, 240, 1]);
const camElev = track([3.8, 89.9], [12.1, 89.9], [15.6, 8.5], [20, 7.0, 1]);
const camAzim = track([3.8, 0], [12.1, 0], [15.6, -6], [20, 1, 1]);

/* ── 빛의 움직임 ── */
const wave = track([11.35, 0], [12.3, 120], [13.6, 520]); // 물결처럼 퍼지는 반경(mm)
const barX = track([9.5, -130], [11.4, 46], [13.2, 150]); // 두 짝을 훑고 바닥으로 넘어가는 빛줄기
const barPower = track([9.5, 0], [10.0, 1], [12.3, 1], [13.1, 0]);
const keyLight = track([3.8, 0], [4.8, 0.7], [6.2, 1], [10.0, 0.8], [11.4, 0.62]);
const rimLight = track([3.8, 0.6], [4.6, 1], [9.5, 1], [10.6, 0.8], [11.4, 0.8]);
const scrimX = track([4.2, 90], [7.4, -30], [10, -70]);
const overhead = track([11.6, -40], [15.6, -26], [20, 24, 1]);

const glance = track([13.2, 210], [16.2, 128], [20, 92, 1]);

/* ── 떠오르는 이어버드 ── */
const heroR = { p: new Vector3(17, 42, 36), yaw: track([13, 16], [15.8, 50], [20, 82, 1]), pitch: 7, roll: -7 };
const heroL = { p: new Vector3(-15, 48.5, 28), yaw: track([13, -10], [15.8, 8], [20, 34, 1]), pitch: 5, roll: 7 };

export function createFilm({ rig, product, floor, camera }) {
  const u = rig.uniforms;
  const pool = u.uPool.value;
  const lens = { focus: 100, aperture: 0, max: 24 };
  const look = { exposure: 1, bloom: 0.031, vignette: 0.45 };
  const v = new Vector3();
  const q = new Quaternion();
  const home = { R: seatPosition(1), L: seatPosition(-1) };

  const aimCamera = (p, t, fov, zUp) => {
    camera.position.set(...p);
    camera.up.set(0, zUp ? 0 : 1, zUp ? 1 : 0);
    camera.fov = fov;
    camera.lookAt(...t);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  function sea(t) {
    product.right.group.visible = false;
    product.box.visible = false;
    floor.mesh.visible = false;
    u.uReveal.value = 0;
    u.uGround.value.w = 0;
    const b = product.left;
    b.group.visible = true;
    b.nozzle.visible = true;
    b.group.position.set(0, 0, 0);
    b.group.quaternion.identity();

    const x = seaSide(t);
    const dawn = ramp(t, -0.9, 1.9);
    rig.light(0, { at: [x, -34, 50], aim: [x * 0.1, -1, 3], w: 18, h: 60, power: 15 * mix(0.35, 1, dawn) * mix(1, 0.72, ramp(t, 2, 3.8)), soft: 0.35, tint: [0.88, 0.95, 1] });
    rig.light(1, { at: [30, -6, 110], aim: [0, 0, 0], w: 90, h: 40, power: 2.0 * mix(0.6, 1, dawn), soft: 0.8, tint: [0.86, 0.94, 1] });
    rig.light(2, { at: [-84, -60, 58], aim: [-3, -2, 3], w: 12, h: 34, power: 17, soft: 0.5, tint: [1, 0.95, 0.9] });
    u.uDome.value.setRGB(0.008, 0.008, 0.01);

    aimCamera(seaCam(t), seaAim(t), 21, true);
    lens.focus = seaFocus(t);
    lens.aperture = 60;
    lens.max = 26;
    pool.w = 0;
    look.exposure = 1.2 * mix(0.75, 1, ramp(t, -0.4, 0.8)) * (1 - ramp(t, 3.45, 3.8));
  }

  function take(t) {
    const R = product.right;
    const L = product.left;
    const cy = altitude(t);

    // 무대가 열리기 전에는 케이스와 바닥이 없다
    const open = t > 9.4;
    product.box.visible = open;
    u.uGround.value.w = 1;
    const radius = wave(t);
    floor.mesh.visible = radius > 0;
    u.uReveal.value = clamp01(radius / 40);
    u.uRevealR.value = radius;
    product.setLid(1 - ramp(t, 13.3, 15.0));
    product.uLed.value = 5 * ramp(t, 14.8, 15.1) * (1 - 0.75 * ramp(t, 15.5, 16.8));

    /* 회전하는 한 쌍: 화면 좌표(x 오른쪽, y 위, z 카메라 쪽) → 눕힌 월드 좌표 */
    const a = spin(t);
    const r = orbit(t);
    const c = Math.cos(a * RAD);
    const n = Math.sin(a * RAD);
    R.group.visible = true;
    L.group.visible = t > 7.0;
    for (const [k, b, side, hero, e] of [
      ['R', R, 1, heroR, ramp(t, 12.3, 15.0)],
      ['L', L, -1, heroL, ramp(t, 12.45, 15.0)],
    ]) {
      const behind = side < 0 ? partnerDepth(t) : 0;
      v.set(side * r * c, cy - side * r * n - behind, home.R.z);
      q.copy(LYING).multiply(turn(a, mix(8, 0, ramp(t, 8.2, 10.2)), 0));
      if (e > 0) {
        // 닫히는 뚜껑에 닿지 않도록, 카메라 쪽으로 둥글게 솟은 다음 제자리로 흘러간다
        const arc = Math.sin(e * Math.PI);
        v.lerp(hero.p, e);
        v.y += arc * 12;
        v.z += arc * 8;
        v.y += 0.8 * Math.sin((t - 15) * 1.1 + side) * ramp(t, 14.8, 16.2);
        q.slerp(turn(hero.yaw(t), hero.pitch, hero.roll), ramp(e, 0.08, 1));
      }
      b.group.position.copy(v);
      b.group.quaternion.copy(q);
      // 앉아 있는 동안 팁은 케이스 안에 가려진다
      b.nozzle.visible = !(open && v.y < 17.5);
      product.uBall.value[side < 0 ? 0 : 1].set(v.x, v.y, v.z, 9.5);
    }

    /* 조명 */
    const S = (x, y, z) => [x, cy + z, -y];
    const solo = 1 - ramp(t, 11.5, 13.2);
    const hall = ramp(t, 11.5, 13.4) * (1 - ramp(t, 19.0, 19.85));
    const front = ramp(t, 13.2, 15.6) * (1 - ramp(t, 19.1, 19.9));

    if (t < 13.1) {
      rig.light(0, { at: S(-62, 44, 78), aim: S(0, 0, 0), w: 60, h: 104, power: 15 * keyLight(t) * solo, soft: 0.5 });
      rig.light(1, { at: S(104, 14, -22), aim: S(0, 0, 0), w: 14, h: 150, power: 25 * rimLight(t) * solo, soft: 0.08, tint: [0.93, 0.97, 1] });
      rig.light(2, { at: S(-100, 6, -44), aim: S(0, 0, 0), w: 14, h: 150, power: 22 * rimLight(t) * solo, soft: 0.08 });
    } else {
      rig.light(0, { at: [-120, 70, 130], aim: [0, 36, 20], w: 90, h: 90, power: 11 * front, soft: 0.6 });
      rig.light(1, { at: [-34, 30, 280], aim: [0, 12, 0], w: 260, h: 18, power: 7 * front, soft: 0.5 });
      rig.light(2, { at: [-170, 40, -60], aim: [0, 30, 20], w: 20, h: 120, power: 16 * front, soft: 0.15 });
    }
    if (t < 9.5) {
      // 도는 동안 머리 위를 천천히 건너가는 넓은 빛
      rig.light(3, { at: S(scrimX(t), 74, 66), aim: S(0, 0, 0), w: 70, h: 40, power: 9 * keyLight(t) * (1 - ramp(t, 8.6, 9.5)), soft: 0.6, tint: [0.92, 0.97, 1] });
    } else if (t < 13.2) {
      // 바로 아래를 비추므로 화면 위쪽(-z)을 기준축으로 삼는다
      rig.light(3, { at: S(barX(t), 10, 92), aim: S(barX(t) * 0.3, 0, 0), up: [0, 0, -1], roll: -0.42, w: 8, h: 190, power: 24 * barPower(t), soft: 0.2 });
    } else {
      // 정면을 보는 한 짝의 결 위로 미끄러지는 빛
      rig.light(3, { at: [glance(t), 76, 170], aim: [-15, 46, 28], w: 44, h: 110, power: 15 * front, soft: 0.45, tint: [0.95, 0.98, 1] });
    }
    rig.light(4, { at: [overhead(t), 124, -96], aim: [overhead(t) * 0.25, 10, 0], w: 200, h: 36, power: 19 * hall, soft: 0.28 });
    rig.light(5, { at: [150, 66, 34], aim: [10, 20, 0], w: 26, h: 130, power: 19 * hall, soft: 0.12, tint: [0.95, 0.98, 1] });
    u.uDome.value.setRGB(0.016, 0.016, 0.018);
    const down = ramp(t, 12.4, 15.2);
    // 바로 위에서 볼 때는 거울상이 케이스에 가려 보이지 않는다
    u.uMirrorMix.value = ramp(t, 12.7, 13.5);
    u.uGroundLit.value.set(mix(0.62, 0.95, down), mix(34, 70, down), mix(190, 340, down), mix(0.3, 0.16, down));

    /* 카메라 */
    const el = camElev(t) * RAD;
    const az = camAzim(t) * RAD;
    const d = camDist(t);
    const aim = camAim(t);
    aimCamera(
      [aim[0] + d * Math.sin(az) * Math.cos(el), aim[1] + d * Math.sin(el), aim[2] + d * Math.cos(az) * Math.cos(el)],
      aim, 20,
    );
    lens.focus = d - mix(5, 2, ramp(t, 9.5, 11)) - mix(0, 15, ramp(t, 12.4, 14.4));
    lens.aperture = mix(44, 13, ramp(t, 9.5, 11.5));
    lens.max = 20;

    pool.set(mix(0.62, 0.5, ramp(t, 4, 8)), 0.56, 0.62, 0.05 * ramp(t, 3.9, 5.4) * (1 - ramp(t, 8.0, 9.6)));
    if (t > 13) pool.set(0.69, 0.56, 0.5, 0.03 * front);
    look.exposure = settle(t, CUT - 0.15, 5.0) * (1 - ramp(t, 19.4, 20.0));
  }

  return {
    lens,
    look,
    seek(t) {
      rig.clear();
      u.uTime.value = t;
      if (t < CUT) sea(t);
      else take(t);
    },
  };
}
