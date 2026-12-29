import type { Intent } from '../sim/types';

export type Command = Intent | 'confirm' | 'pause' | 'restart' | 'mute';

/** 글자가 아니라 자판 위치(code)로 읽어, 한글 입력 상태에서도 그대로 동작한다. */
const KEYS: Record<string, Command[]> = {
  ArrowLeft: ['left'],
  KeyA: ['left'],
  ArrowRight: ['right'],
  KeyD: ['right'],
  ArrowUp: ['jump'],
  KeyW: ['jump'],
  // 스페이스는 화면에 따라 점프이기도, 시작·다시 시작이기도 하다. 받는 쪽이 상태를 보고 고른다.
  Space: ['jump', 'confirm'],
  Enter: ['confirm'],
  ArrowDown: ['slide'],
  KeyS: ['slide'],
  KeyP: ['pause'],
  Escape: ['pause'],
  KeyR: ['restart'],
  KeyM: ['mute'],
};

/** 이만큼(px) 밀면 스와이프로 친다. 손가락을 떼기 전에 바로 반응한다. */
const SWIPE_DISTANCE = 26;
/** 손가락을 떼지 않고도, 잠깐 멈추면 다음 스와이프를 받는다(ms). */
const REARM_AFTER = 90;

interface Stroke {
  id: number;
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  movedAt: number;
  /** 방금 실행한 방향. 같은 방향으로 계속 밀어도 두 번 실행되지 않게 한다. */
  fired: Intent | null;
  used: boolean;
}

/** 키보드·마우스·터치를 게임이 이해하는 명령으로 바꾼다. */
export class Input {
  private stroke: Stroke | null = null;
  private readonly cleanup: Array<() => void> = [];

  constructor(
    private readonly surface: HTMLElement,
    private readonly onCommands: (commands: Command[]) => void,
    /** 끌지 않고 가볍게 누른 경우(시작 화면의 클릭) */
    private readonly onTap: () => void,
    /** 소리를 켤 수 있는 첫 사용자 동작 */
    private readonly onGesture: () => void,
  ) {
    this.listen(window, 'keydown', this.handleKey);
    this.listen(surface, 'pointerdown', this.handleDown);
    this.listen(window, 'pointermove', this.handleMove);
    this.listen(window, 'pointerup', this.handleUp);
    this.listen(window, 'pointercancel', this.handleCancel);
    this.listen(surface, 'contextmenu', (event: Event) => event.preventDefault());
    // 브라우저는 손가락을 "뗄 때"를 사용자 동작으로 친다. 대는 순간에 소리를 켜면 막힌다.
    this.listen(window, 'touchend', () => this.onGesture());
    this.listen(window, 'click', () => this.onGesture());
  }

  dispose(): void {
    for (const remove of this.cleanup) remove();
  }

  private listen<K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, handler: (event: WindowEventMap[K]) => void): void {
    const listener = handler as EventListener;
    target.addEventListener(type, listener);
    this.cleanup.push(() => target.removeEventListener(type, listener));
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const commands = KEYS[event.code];
    if (!commands) return;
    this.onGesture();
    // 버튼에 초점이 있으면 스페이스·엔터는 그 버튼을 누르는 데 쓴다.
    const onButton = event.target instanceof HTMLButtonElement && (event.code === 'Space' || event.code === 'Enter');
    if (onButton) return;
    event.preventDefault();
    if (!event.repeat) this.onCommands(commands);
  };

  private readonly handleDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') this.onGesture();
    // 버튼 위에서 시작한 누름은 버튼의 것이다.
    if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button'))) return;
    // 두 손가락을 번갈아 쓰면 나중에 댄 손가락을 따른다.
    this.stroke = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      movedAt: event.timeStamp,
      fired: null,
      used: false,
    };
  };

  private readonly handleMove = (event: PointerEvent): void => {
    const { stroke } = this;
    if (!stroke || stroke.id !== event.pointerId) return;
    const stepX = event.clientX - stroke.lastX;
    const stepY = event.clientY - stroke.lastY;
    if (Math.abs(stepX) + Math.abs(stepY) < 1) return;
    if (event.timeStamp - stroke.movedAt > REARM_AFTER) stroke.fired = null;
    stroke.lastX = event.clientX;
    stroke.lastY = event.clientY;
    stroke.movedAt = event.timeStamp;

    if (stroke.fired && towards(stroke.fired, stepX, stepY)) {
      // 같은 방향으로 이어지는 움직임은 흘려보내고, 기준점만 따라 옮긴다.
      stroke.x = event.clientX;
      stroke.y = event.clientY;
      return;
    }
    const dx = event.clientX - stroke.x;
    const dy = event.clientY - stroke.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_DISTANCE) return;
    const intent: Intent = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'jump' : 'slide';
    stroke.fired = intent;
    stroke.used = true;
    stroke.x = event.clientX;
    stroke.y = event.clientY;
    this.onCommands([intent]);
  };

  private readonly handleUp = (event: PointerEvent): void => {
    const { stroke } = this;
    if (!stroke || stroke.id !== event.pointerId) return;
    this.stroke = null;
    // 화면 밖에서 뗀 것이 아니라면 짧은 누름으로 본다.
    if (!stroke.used && this.surface.isConnected) this.onTap();
  };

  private readonly handleCancel = (): void => {
    this.stroke = null;
  };
}

function towards(intent: Intent, dx: number, dy: number): boolean {
  if (intent === 'left') return dx < 0 && Math.abs(dx) >= Math.abs(dy);
  if (intent === 'right') return dx > 0 && Math.abs(dx) >= Math.abs(dy);
  if (intent === 'jump') return dy < 0 && Math.abs(dy) >= Math.abs(dx);
  return dy > 0 && Math.abs(dy) >= Math.abs(dx);
}
