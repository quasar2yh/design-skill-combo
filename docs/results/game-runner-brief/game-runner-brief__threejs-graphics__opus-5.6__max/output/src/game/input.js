/**
 * 조작. 마지막으로 쓴 장치가 여우를 이끈다.
 *   키보드  ← → 옆 걸음, ↑ W Space 도약, ↓ S 미끄러지기(누르고 있으면 길게)
 *   마우스  포인터 쪽으로 이동, 왼쪽 클릭 도약, 오른쪽 클릭이나 휠 아래로 미끄러지기
 *   터치    옆·위·아래로 밀기
 */
import { PLAY } from '../config.js';
import { clamp } from '../core/math.js';

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'slide', KeyS: 'slide',
  Enter: 'confirm', NumpadEnter: 'confirm',
  Escape: 'pause', KeyP: 'pause',
  KeyM: 'mute',
};

const TAKEOVER = 14; // 마우스가 이만큼(px) 움직여야 조종을 넘겨받는다
const SWIPE = 26;

export class Input {
  /** act(동작, 눌림, 이벤트) */
  constructor(surface, act) {
    this.surface = surface;
    this.act = act;
    this.playing = false;
    this.pointer = 0; // 화면 가로 -1..1
    this.travel = 0;
    this.steering = false;
    this.lastWheel = 0;
    this.lastMove = 0;
    this.use('keyboard');

    addEventListener('keydown', (e) => this.key(e));
    addEventListener('keyup', (e) => KEYS[e.code] === 'slide' && act('slide', false, e));
    addEventListener('pointermove', (e) => this.move(e));
    addEventListener('pointerup', (e) => this.release(e));
    addEventListener('pointercancel', (e) => this.release(e));
    addEventListener('pointerdown', (e) => e.pointerType === 'touch' && this.use('touch'), true);
    surface.addEventListener('pointerdown', (e) => this.press(e));
    addEventListener('wheel', (e) => this.wheel(e), { passive: true });
    addEventListener('contextmenu', (e) => (this.playing || e.target === surface) && e.preventDefault());
  }

  use(device) {
    this.device = device;
    document.body.dataset.device = device;
    if (device !== 'mouse') {
      this.steering = false;
      this.travel = 0;
    }
  }

  /** 판이 시작되면 부른다. 단추를 누른 자리로 여우가 쏠리지 않도록 마우스를 다시 움직일 때까지 기다린다. */
  begin() {
    this.playing = true;
    this.steering = false;
    this.travel = 0;
  }

  end() {
    this.playing = false;
    this.touch = null;
  }

  key(e) {
    const action = KEYS[e.code];
    if (!action || e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.playing) e.preventDefault();
    if (e.repeat) return;
    if (action !== 'mute' && action !== 'pause') this.use('keyboard');
    this.act(action, true, e);
  }

  aim(e) {
    this.pointer = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1);
  }

  move(e) {
    if (e.pointerType === 'touch') {
      this.swipe(e);
      return;
    }
    this.aim(e);
    // 책상이 흔들려 조금씩 움직인 것은 쌓지 않는다.
    if (e.timeStamp - this.lastMove > 200) this.travel = 0;
    this.lastMove = e.timeStamp;
    this.travel += Math.abs(e.movementX) + Math.abs(e.movementY);
    if (this.travel > TAKEOVER && !this.steering) {
      this.use('mouse');
      this.steering = true;
    }
  }

  press(e) {
    if (!this.playing) return;
    e.preventDefault();
    if (e.pointerType === 'touch') {
      this.touch = { x: e.clientX, y: e.clientY };
      return;
    }
    this.aim(e);
    this.use('mouse');
    if (e.button === 0) this.act('jump', true, e);
    if (e.button === 2) this.act('slide', true, e);
  }

  release(e) {
    const touch = e.pointerType === 'touch';
    if (touch) this.touch = null;
    if (touch || e.button === 2) this.act('slide', false, e);
  }

  swipe(e) {
    if (!this.touch) return;
    const dx = e.clientX - this.touch.x;
    const dy = e.clientY - this.touch.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
    if (Math.abs(dx) > Math.abs(dy)) this.act(dx < 0 ? 'left' : 'right', true, e);
    else this.act(dy < 0 ? 'jump' : 'slide', true, e);
    // 손을 떼지 않고 이어서 밀 수 있다.
    this.touch = { x: e.clientX, y: e.clientY };
  }

  wheel(e) {
    // 터치패드는 한 번 밀어도 여러 번 알려 오므로 처음 것만 받는다.
    if (!this.playing || e.deltaY < 8 || e.timeStamp - this.lastWheel < 420) return;
    this.lastWheel = e.timeStamp;
    this.act('slide', true, e);
    this.act('slide', false, e);
  }

  /** 포인터가 가리키는 좌우 자리(m). 조종 중이 아니면 null. 화면 가운데 절반만으로 길 양 끝에 닿는다. */
  get steerX() {
    if (!this.steering) return null;
    const reach = innerWidth > innerHeight ? 0.5 : 0.8;
    return clamp(this.pointer / reach, -1, 1) * PLAY.reachX;
  }
}
