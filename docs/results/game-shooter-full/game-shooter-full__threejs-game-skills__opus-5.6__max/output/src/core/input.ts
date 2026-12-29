import type { Sim } from '../sim/sim.ts';
import type { Intent } from '../sim/types.ts';
import { isTouchDevice } from './quality.ts';

export type Command = 'pause' | 'mute' | 'confirm' | 'restart' | 'pick1' | 'pick2' | 'pick3';

export interface StickView {
  active: boolean;
  /** 스틱 중심(CSS px) */
  cx: number;
  cy: number;
  /** 손잡이 위치 −1–1 */
  x: number;
  y: number;
}

const COMMANDS: Record<string, Command> = {
  KeyP: 'pause',
  Escape: 'pause',
  KeyM: 'mute',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  KeyR: 'restart',
  Digit1: 'pick1',
  Digit2: 'pick2',
  Digit3: 'pick3',
  Numpad1: 'pick1',
  Numpad2: 'pick2',
  Numpad3: 'pick3',
};
const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
/** 스틱 반지름(px)과 무시하는 가운데 영역 */
export const STICK_RADIUS = 54;
const DEAD = 0.16;

/**
 * 키보드·마우스·터치를 하나의 Intent로 모은다.
 * 글자 대신 물리 키(event.code)를 읽으므로 한글 입력 상태에서도 WASD가 그대로 동작한다.
 */
export class Input {
  readonly intent: Intent = { moveX: 0, moveZ: 0, aimX: 0, aimZ: 0, fire: false, dash: false };
  readonly left: StickView = { active: false, cx: 0, cy: 0, x: 0, y: 0 };
  readonly right: StickView = { active: false, cx: 0, cy: 0, x: 0, y: 0 };
  /** 마우스 위치(CSS px) */
  mouseX = 0;
  mouseY = 0;
  /** 마지막으로 쓴 입력 장치가 터치인지. 처음에는 기기 종류로 짐작한다 */
  touch = isTouchDevice();
  /** 전투 중일 때만 이동·사격 키의 브라우저 기본 동작을 막는다 */
  capturing = false;

  onCommand: (command: Command) => void = () => {};
  onGesture: () => void = () => {};
  onTouchChange: (touch: boolean) => void = () => {};
  /** 창이 포커스를 잃었을 때 */
  onBlur: () => void = () => {};

  private readonly keys = new Set<string>();
  private mouseDown = false;
  private dashQueued = false;
  private leftId = -1;
  private rightId = -1;
  private readonly surface: HTMLElement;

  constructor(surface: HTMLElement) {
    this.surface = surface;
    this.mouseX = window.innerWidth / 2;
    this.mouseY = window.innerHeight * 0.35;
    window.addEventListener('keydown', this.keyDown);
    window.addEventListener('keyup', this.keyUp);
    window.addEventListener('blur', this.blur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.blur();
    });
    window.addEventListener('pointermove', this.pointerMove);
    window.addEventListener(
      'pointerdown',
      (e) => {
        this.onGesture();
        // 메뉴 버튼을 먼저 누르는 일이 많으므로 어디를 만지든 터치 모드로 바꾼다
        if (e.pointerType === 'touch') this.setTouch(true);
      },
      true,
    );
    // 터치는 손을 떼는 순간에야 브라우저가 소리를 허락하는 경우가 있다
    window.addEventListener('pointerup', () => this.onGesture(), true);
    surface.addEventListener('pointerdown', this.pointerDown);
    window.addEventListener('pointerup', this.pointerUp);
    window.addEventListener('pointercancel', this.pointerUp);
    surface.addEventListener('contextmenu', (e) => e.preventDefault());
    // iOS에서 두 손가락 확대와 길게 누르기 선택을 막는다
    surface.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
  }

  queueDash(): void {
    this.dashQueued = true;
  }

  /**
   * 화면이 바뀔 때 예약된 대시만 지운다. 누르고 있는 키와 버튼은 계속 추적하므로,
   * 이동 키를 누른 채 강화를 고르면 다음 웨이브에서 끊기지 않고 이어서 움직인다.
   */
  flush(): void {
    this.dashQueued = false;
  }

  /** 눌려 있던 입력을 모두 놓는다. 창이 포커스를 잃으면 떼는 신호를 받지 못하기 때문이다 */
  release(): void {
    this.keys.clear();
    this.mouseDown = false;
    this.dashQueued = false;
    this.leftId = -1;
    this.rightId = -1;
    for (const s of [this.left, this.right]) {
      s.active = false;
      s.x = 0;
      s.y = 0;
    }
  }

  /** 매 프레임 한 번. pick은 화면 좌표를 월드 좌표로 바꾼다 */
  sample(sim: Sim, pick: (x: number, y: number, out: { x: number; z: number }) => void): Intent {
    const i = this.intent;
    const down = (a: string, b: string): number => (this.keys.has(a) || this.keys.has(b) ? 1 : 0);
    i.moveX = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
    i.moveZ = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp');
    if (this.left.active) {
      const l = Math.hypot(this.left.x, this.left.y);
      if (l > DEAD) {
        const k = Math.min(1, (l - DEAD) / (0.82 - DEAD)) / l;
        i.moveX = this.left.x * k;
        i.moveZ = this.left.y * k;
      }
    }
    const p = sim.player;
    if (this.touch) {
      const l = Math.hypot(this.right.x, this.right.y);
      const aiming = this.right.active && l > DEAD;
      i.fire = aiming;
      if (aiming) this.assist(sim, this.right.x / l, this.right.y / l);
      else if (Math.hypot(i.moveX, i.moveZ) > 0.2) {
        // 쏘지 않을 때는 가는 쪽을 본다
        const m = Math.hypot(i.moveX, i.moveZ);
        i.aimX = p.x + (i.moveX / m) * 6;
        i.aimZ = p.z + (i.moveZ / m) * 6;
      } else {
        i.aimX = p.x + p.aimX * 6;
        i.aimZ = p.z + p.aimZ * 6;
      }
    } else {
      this.world.x = i.aimX;
      this.world.z = i.aimZ;
      pick(this.mouseX, this.mouseY, this.world);
      i.aimX = this.world.x;
      i.aimZ = this.world.z;
      i.fire = this.mouseDown;
    }
    i.dash = this.dashQueued;
    this.dashQueued = false;
    return i;
  }

  private readonly world = { x: 0, z: 0 };

  /** 터치 조준 보정: 스틱 방향 ±11° 안의 적에게 살짝 붙는다 */
  private assist(sim: Sim, dx: number, dz: number): void {
    const p = sim.player;
    const i = this.intent;
    let best = Math.cos((11 * Math.PI) / 180);
    let tx = p.x + dx * 9;
    let tz = p.z + dz * 9;
    const test = (x: number, z: number, vx: number, vz: number): void => {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < 0.5 || d > 19) return;
      // 탄이 날아가는 시간만큼 앞을 겨눈다
      const lead = d / 30;
      const ax = x + vx * lead - p.x;
      const az = z + vz * lead - p.z;
      const l = Math.hypot(ax, az) || 1;
      const dot = (ax * dx + az * dz) / l;
      if (dot > best) {
        best = dot;
        tx = p.x + ax;
        tz = p.z + az;
      }
    };
    for (const e of sim.enemies) if (e.active) test(e.x, e.z, e.vx, e.vz);
    if (sim.boss.active) test(sim.boss.x, sim.boss.z, sim.boss.vx, sim.boss.vz);
    i.aimX = tx;
    i.aimZ = tz;
  }

  private readonly keyDown = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    this.onGesture();
    if (this.capturing && (MOVE_KEYS.has(e.code) || e.code === 'Space')) e.preventDefault();
    if (MOVE_KEYS.has(e.code)) {
      this.keys.add(e.code);
      this.setTouch(false);
      return;
    }
    if (e.repeat) return;
    if (e.code === 'Space') {
      if (this.capturing) this.dashQueued = true;
      return;
    }
    const command = COMMANDS[e.code];
    if (command) this.onCommand(command);
  };

  private readonly keyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private readonly blur = (): void => {
    this.release();
    this.onBlur();
  };

  private setTouch(touch: boolean): void {
    if (this.touch === touch) return;
    this.touch = touch;
    if (touch) this.mouseDown = false;
    this.onTouchChange(touch);
  }

  private readonly pointerDown = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') {
      this.setTouch(true);
      if (!this.capturing) return;
      const leftSide = e.clientX < window.innerWidth * 0.5;
      const stick = leftSide ? this.left : this.right;
      if (leftSide ? this.leftId >= 0 : this.rightId >= 0) return;
      if (leftSide) this.leftId = e.pointerId;
      else this.rightId = e.pointerId;
      stick.active = true;
      // 누른 자리가 스틱의 중심이 된다. 화면 끝에서는 안쪽으로 조금 당긴다
      const m = STICK_RADIUS + 10;
      stick.cx = Math.min(window.innerWidth - m, Math.max(m, e.clientX));
      stick.cy = Math.min(window.innerHeight - m, Math.max(m, e.clientY));
      this.moveStick(stick, e);
      return;
    }
    this.setTouch(false);
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
    if (e.button === 0) {
      this.mouseDown = true;
      // 창 밖에서 놓아도 사격이 멈추도록 포인터를 붙잡는다
      try {
        this.surface.setPointerCapture(e.pointerId);
      } catch {
        // 이미 사라진 포인터면 무시한다
      }
    }
  };

  private readonly pointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') {
      if (e.pointerId === this.leftId) this.moveStick(this.left, e);
      else if (e.pointerId === this.rightId) this.moveStick(this.right, e);
      return;
    }
    if (e.movementX !== 0 || e.movementY !== 0) this.setTouch(false);
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
  };

  private readonly pointerUp = (e: PointerEvent): void => {
    if (e.pointerId === this.leftId) {
      this.leftId = -1;
      this.left.active = false;
      this.left.x = 0;
      this.left.y = 0;
    } else if (e.pointerId === this.rightId) {
      this.rightId = -1;
      this.right.active = false;
      this.right.x = 0;
      this.right.y = 0;
    } else if (e.pointerType !== 'touch' && (e.button === 0 || e.type === 'pointercancel')) {
      this.mouseDown = false;
    }
  };

  private moveStick(stick: StickView, e: PointerEvent): void {
    let x = (e.clientX - stick.cx) / STICK_RADIUS;
    let y = (e.clientY - stick.cy) / STICK_RADIUS;
    const l = Math.hypot(x, y);
    if (l > 1) {
      // 끝까지 밀면 중심이 따라와 방향을 빨리 바꿀 수 있다
      const over = (l - 1) * STICK_RADIUS;
      stick.cx += (x / l) * over * 0.35;
      stick.cy += (y / l) * over * 0.35;
      x /= l;
      y /= l;
    }
    stick.x = x;
    stick.y = y;
  }
}
