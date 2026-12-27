export type Intent =
  | 'left'
  | 'right'
  | 'jump'
  | 'slide'
  | 'pause'
  | 'mute'
  | 'restart'
  | 'confirm' // Space / Enter / click / tap: start or restart from menus
  | 'tap';

const KEY_INTENTS: Record<string, Intent[]> = {
  ArrowLeft: ['left'],
  KeyA: ['left'],
  ArrowRight: ['right'],
  KeyD: ['right'],
  Space: ['jump', 'confirm'],
  ArrowUp: ['jump'],
  KeyW: ['jump'],
  ArrowDown: ['slide'],
  KeyS: ['slide'],
  KeyP: ['pause'],
  Escape: ['pause'],
  KeyM: ['mute'],
  KeyR: ['restart'],
  Enter: ['confirm'],
  NumpadEnter: ['confirm'],
};

const SWIPE_THRESHOLD = 28; // px

/**
 * Converts keyboard, mouse and touch into a queue of discrete intents. The game
 * drains the queue once per frame, so every press is handled exactly once.
 */
export class Input {
  private readonly queue: Intent[] = [];
  private pointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private swiped = false;

  private readonly onKeyDown = (event: KeyboardEvent) => {
    const intents = KEY_INTENTS[event.code];
    if (!intents) return;
    event.preventDefault();
    if (event.repeat) return;
    for (const intent of intents) this.queue.push(intent);
  };

  private readonly onPointerDown = (event: PointerEvent) => {
    if (this.isUiTarget(event.target)) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.swiped = false;
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    if (event.pointerId !== this.pointerId || this.swiped) return;
    const dx = event.clientX - this.startX;
    const dy = event.clientY - this.startY;
    if (Math.hypot(dx, dy) < SWIPE_THRESHOLD) return;
    // Fire the swipe as soon as it is recognised rather than on release.
    this.swiped = true;
    if (Math.abs(dx) > Math.abs(dy)) this.queue.push(dx < 0 ? 'left' : 'right');
    else this.queue.push(dy < 0 ? 'jump' : 'slide');
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    if (!this.swiped) this.queue.push('tap');
  };

  private readonly onTouchMove = (event: TouchEvent) => {
    // Stop the page from scrolling/bouncing while swiping on the game.
    if (!this.isUiTarget(event.target)) event.preventDefault();
  };

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
  }

  /** Inject an intent through the same queue (UI buttons, test autopilot). */
  push(intent: Intent): void {
    this.queue.push(intent);
  }

  drain(target: Intent[]): Intent[] {
    target.length = 0;
    for (const intent of this.queue) target.push(intent);
    this.queue.length = 0;
    return target;
  }

  clear(): void {
    this.queue.length = 0;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('touchmove', this.onTouchMove);
  }

  private isUiTarget(target: EventTarget | null): boolean {
    return target instanceof Element && target.closest('button, a, [data-ui]') !== null;
  }
}
