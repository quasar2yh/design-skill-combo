// 키보드 · 마우스 · 터치 입력을 한 가지 형식으로 모읍니다.
// 한글 입력 상태에서도 WASD가 먹히도록 글자가 아니라 키 위치(event.code)를 읽습니다.

const MOVE = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

export class Input {
  /** handlers: { key(code), playing(): boolean, touchMode(on), blur() } */
  constructor(canvas, handlers) {
    this.canvas = canvas;
    this.handlers = handlers;
    this.keys = new Set();
    this.pointer = { x: innerWidth / 2, y: innerHeight * 0.3 };
    this.mouseDown = false;
    this.dashQueued = false;
    this.touch = null; // Touch 객체(ui/touch.js)

    addEventListener('keydown', (e) => this.onKeyDown(e));
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => {
      this.release();
      handlers.blur();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      this.release();
      handlers.blur();
    });

    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      // 터치 직후 브라우저가 흉내 내는 마우스 이벤트는 무시하고, 진짜 마우스가 움직이면 되돌립니다.
      if (this.touch?.active && performance.now() - this.touch.lastAt < 1500) return;
      handlers.touchMode(false);
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      if (e.button === 0) this.mouseDown = true;
      canvas.setPointerCapture(e.pointerId);
    });
    const up = (e) => {
      if (e.pointerType !== 'touch' && (e.button === 0 || e.type === 'pointercancel')) this.mouseDown = false;
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('dragstart', (e) => e.preventDefault());
  }

  onKeyDown(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const playing = this.handlers.playing();
    if (e.code in MOVE || e.code === 'Space') {
      // 메뉴에서 Tab으로 고른 버튼은 Space로도 눌리게 둡니다.
      if (playing || !(document.activeElement instanceof HTMLButtonElement)) e.preventDefault();
    }
    if (e.repeat) return;
    this.keys.add(e.code);
    if (e.code === 'Space' && playing) this.dashQueued = true;
    this.handlers.key(e.code, e);
  }

  release() {
    this.keys.clear();
    this.mouseDown = false;
    this.dashQueued = false;
    this.touch?.release();
  }

  /** 시뮬레이션 입력에 이동 · 사격 · 대시를 채웁니다. 조준점은 main.js가 카메라로 계산합니다. */
  fill(out) {
    let x = 0;
    let z = 0;
    for (const code of this.keys) {
      const m = MOVE[code];
      if (m) {
        x += m[0];
        z += m[1];
      }
    }
    x = Math.sign(x);
    z = Math.sign(z);
    const t = this.touch;
    if (t?.active) {
      if (t.move.x || t.move.y) {
        x = t.move.x;
        z = t.move.y;
      }
      out.fire = t.firing;
    } else out.fire = this.mouseDown;
    out.mx = x;
    out.mz = z;
    if (this.dashQueued) {
      out.dash = true;
      this.dashQueued = false;
    }
  }
}
