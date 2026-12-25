export type Intent = 'left' | 'right' | 'jump' | 'slide' | 'dash' | 'pause' | 'confirm' | 'mute' | 'restart';

const KEY_MAP: Record<string, Intent> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyE: 'dash',
  KeyP: 'pause',
  Escape: 'pause',
  KeyM: 'mute',
  KeyR: 'restart',
};

const DRAG_THRESHOLD = 34;

/**
 * Keyboard + mouse (and touch through the same pointer path) translated into
 * discrete intents. Space/Enter also act as "confirm" on menus.
 */
export class Input {
  private readonly queue: Intent[] = [];
  private pointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private startTime = 0;
  private gestured = false;

  constructor(private readonly surface: HTMLElement) {
    window.addEventListener('keydown', this.onKeyDown);
    surface.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    surface.addEventListener('contextmenu', this.onContextMenu);
    surface.addEventListener('auxclick', this.onContextMenu);
  }

  /** Drain queued intents (call once per frame). */
  drain(out: Intent[]): Intent[] {
    out.length = 0;
    for (const intent of this.queue) out.push(intent);
    this.queue.length = 0;
    return out;
  }

  push(intent: Intent): void {
    if (this.queue.length < 16) this.queue.push(intent);
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    this.surface.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.surface.removeEventListener('contextmenu', this.onContextMenu);
    this.surface.removeEventListener('auxclick', this.onContextMenu);
  }

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (event.repeat) return;
    const target = event.target as HTMLElement | null;
    // Let focused buttons handle their own Enter/Space activation.
    if (target && target.tagName === 'BUTTON' && (event.code === 'Enter' || event.code === 'Space')) return;
    if (event.code === 'Enter' || event.code === 'NumpadEnter') {
      this.push('confirm');
      event.preventDefault();
      return;
    }
    const intent = KEY_MAP[event.code];
    if (!intent) return;
    if (event.code === 'Space') this.push('confirm');
    this.push(intent);
    event.preventDefault();
  };

  private readonly onPointerDown = (event: PointerEvent) => {
    if (event.button === 2) {
      this.push('slide');
      event.preventDefault();
      return;
    }
    if (event.button === 1) {
      this.push('dash');
      event.preventDefault();
      return;
    }
    if (event.button !== 0) return;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.startTime = performance.now();
    this.gestured = false;
    this.surface.focus({ preventScroll: true });
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    if (this.pointerId !== event.pointerId) return;
    const dx = event.clientX - this.startX;
    const dy = event.clientY - this.startY;
    if (Math.abs(dx) > DRAG_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      this.push(dx < 0 ? 'left' : 'right');
      // Re-anchor so a long drag can cross two lanes.
      this.startX = event.clientX;
      this.startY = event.clientY;
      this.gestured = true;
    } else if (Math.abs(dy) > DRAG_THRESHOLD * 1.2 && Math.abs(dy) > Math.abs(dx)) {
      this.push(dy < 0 ? 'jump' : 'slide');
      this.startX = event.clientX;
      this.startY = event.clientY;
      this.gestured = true;
    }
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    if (this.pointerId !== event.pointerId) return;
    this.pointerId = null;
    if (!this.gestured && performance.now() - this.startTime < 450) {
      this.push('jump');
    }
  };

  private readonly onContextMenu = (event: Event) => {
    event.preventDefault();
  };
}
