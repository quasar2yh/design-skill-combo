// 키보드 + 포인터(터치/마우스) 스와이프 → 의도(intent) 큐.
// intents: 'left' | 'right' | 'jump' | 'slide' | 'pause' | 'mute' | 'confirm' | 'restart'
const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  KeyP: 'pause',
  Escape: 'pause',
  KeyM: 'mute',
  KeyR: 'restart',
  Enter: 'confirm',
};

const SWIPE_MIN = 28; // px

export class Input {
  constructor(target) {
    this.queue = [];
    this.onFirstInput = null;
    this.firstInputSeen = false;
    this.swipe = null;

    window.addEventListener('keydown', (e) => {
      const intent = KEYMAP[e.code];
      if (!intent) return;
      // 페이지 스크롤 방지
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      this.markFirst();
      if (e.repeat) return; // 길게 누름 반복은 무시(연타만 의도로 인정)
      this.queue.push(intent);
      if (e.code === 'Space') this.queue.push('space'); // 시작/재시작 확인용(플레이 중엔 무시)
    });

    target.addEventListener('pointerdown', (e) => {
      this.markFirst();
      this.swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, fired: false, t: performance.now() };
    });
    target.addEventListener('pointermove', (e) => {
      const s = this.swipe;
      if (!s || s.id !== e.pointerId || s.fired) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
      s.fired = true;
      if (Math.abs(dx) > Math.abs(dy)) this.queue.push(dx < 0 ? 'left' : 'right');
      else this.queue.push(dy < 0 ? 'jump' : 'slide');
    });
    const end = (e) => {
      const s = this.swipe;
      if (!s || s.id !== e.pointerId) return;
      if (!s.fired && performance.now() - s.t < 450) this.queue.push('tap');
      this.swipe = null;
    };
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', () => (this.swipe = null));
    // 모바일에서 스와이프가 페이지를 움직이지 않도록
    target.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  markFirst() {
    if (this.firstInputSeen) return;
    this.firstInputSeen = true;
    this.onFirstInput?.();
  }

  drain() {
    const q = this.queue;
    this.queue = [];
    return q;
  }

  clear() {
    this.queue.length = 0;
  }
}
