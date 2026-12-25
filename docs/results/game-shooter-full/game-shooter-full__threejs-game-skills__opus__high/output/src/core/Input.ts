/**
 * Input intents. Keyboard/mouse on desktop; twin virtual sticks + dash button on touch.
 * Gameplay reads only the intent fields, never raw events.
 */
export class Input {
  moveX = 0;
  moveZ = 0;
  /** mouse position in client pixels */
  mouseX = window.innerWidth / 2;
  mouseY = window.innerHeight / 2;
  firing = false;
  /** touch aim stick: direction in screen space when active */
  touchAim = false;
  touchAimX = 0;
  touchAimY = 0;
  touchMode = false;
  private readonly keys = new Set<string>();
  private dashQueued = false;
  private readonly pressed: string[] = [];
  private mouseDown = false;
  private readonly cleanup: Array<() => void> = [];
  onFirstGesture: (() => void) | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly moveStick: HTMLElement,
    private readonly aimStick: HTMLElement,
    private readonly dashButton: HTMLElement,
  ) {
    const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      target.addEventListener(type, fn as EventListener, opts);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener, opts));
    };

    on(window, 'keydown', (e) => {
      this.gesture();
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (!e.repeat) this.pressed.push(e.code);
      this.keys.add(e.code);
      if (e.code === 'Space' && !e.repeat) this.dashQueued = true;
    });
    on(window, 'keyup', (e) => {
      this.keys.delete(e.code);
    });
    on(window, 'blur', () => {
      this.keys.clear();
      this.mouseDown = false;
    });
    on(window, 'pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        this.touchMode = false;
      }
    });
    // Track the physical button on the whole window so a press that lands on a
    // fading overlay (or is held through an upgrade pick) still fires in play.
    on(window, 'pointerdown', (e) => {
      this.gesture();
      if (e.pointerType === 'mouse' && e.button === 0) {
        this.mouseDown = true;
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
      }
    });
    on(window, 'pointerup', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0) this.mouseDown = false;
    });
    on(this.canvas, 'contextmenu', (e) => e.preventDefault());

    this.bindStick(this.moveStick, (x, y, active) => {
      this.stickMoveX = active ? x : 0;
      this.stickMoveY = active ? y : 0;
    });
    this.bindStick(this.aimStick, (x, y, active) => {
      const mag = Math.hypot(x, y);
      this.touchAim = active && mag > 0.25;
      if (mag > 0.05) {
        this.touchAimX = x / mag;
        this.touchAimY = y / mag;
      }
    });
    on(this.dashButton, 'pointerdown', (e) => {
      e.preventDefault();
      this.gesture();
      this.touchMode = true;
      this.dashQueued = true;
    });
  }

  private stickMoveX = 0;
  private stickMoveY = 0;

  private gesture(): void {
    if (this.onFirstGesture) this.onFirstGesture();
  }

  private bindStick(el: HTMLElement, cb: (x: number, y: number, active: boolean) => void): void {
    const knob = el.querySelector<HTMLElement>('.knob');
    let id = -1;
    let cx = 0;
    let cy = 0;
    const radius = () => el.clientWidth * 0.42;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      let x = (e.clientX - cx) / radius();
      let y = (e.clientY - cy) / radius();
      const m = Math.hypot(x, y);
      if (m > 1) {
        x /= m;
        y /= m;
      }
      if (knob) knob.style.transform = `translate(${x * radius()}px, ${y * radius()}px)`;
      cb(x, y, true);
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (knob) knob.style.transform = 'translate(0px, 0px)';
      cb(0, 0, false);
    };
    const down = (e: PointerEvent) => {
      e.preventDefault();
      this.gesture();
      this.touchMode = true;
      id = e.pointerId;
      const r = el.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
      el.setPointerCapture(e.pointerId);
      move(e);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    this.cleanup.push(() => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', end);
      el.removeEventListener('pointercancel', end);
    });
  }

  /** Recompute move/fire intents for this frame. Screen-space: up = -Z (camera looks north). */
  poll(): void {
    let x = 0;
    let z = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;
    x += this.stickMoveX;
    z += this.stickMoveY;
    const m = Math.hypot(x, z);
    if (m > 1) {
      x /= m;
      z /= m;
    }
    this.moveX = x;
    this.moveZ = z;
    this.firing = this.mouseDown || this.touchAim;
  }

  consumeDash(): boolean {
    const d = this.dashQueued;
    this.dashQueued = false;
    return d;
  }

  /** Key codes pressed since last call (for menus / toggles). */
  consumePressed(): string[] {
    if (this.pressed.length === 0) return EMPTY;
    const out = this.pressed.slice();
    this.pressed.length = 0;
    return out;
  }

  resetHeld(): void {
    this.dashQueued = false;
  }

  dispose(): void {
    for (const fn of this.cleanup) fn();
  }
}

const EMPTY: string[] = [];
