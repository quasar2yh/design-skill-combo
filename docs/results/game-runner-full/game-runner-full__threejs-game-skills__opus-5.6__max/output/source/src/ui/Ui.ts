import { LIVES, MOON, SCORE } from '../config';
import type { RunSim } from '../sim/run';
import type { ObstacleKind } from '../sim/types';

export type Screen = 'loading' | 'title' | 'play' | 'pause' | 'over';
export type HintKind = 'jump' | 'slide' | 'lane';

export interface RunResult {
  score: number;
  best: number;
  record: boolean;
  distance: number;
  fireflies: number;
  streak: number;
  cause: ObstacleKind | null;
}

export interface UiHandlers {
  resume(): void;
  restart(): void;
  pause(): void;
  mute(): void;
}

const number = new Intl.NumberFormat('ko-KR');

/** 왜 부딪혔고 다음엔 어떻게 하면 되는지 알려 준다. 좁은 화면에서는 두 줄로 나뉜다. */
const CAUSES: Record<ObstacleKind, [what: string, how: string]> = {
  log: ['쓰러진 통나무에 걸렸습니다.', '뛰어넘어 보세요.'],
  branch: ['낮은 가지에 부딪혔습니다.', '몸을 낮춰 미끄러져 보세요.'],
  rock: ['이끼 바위에 부딪혔습니다.', '뛰어넘을 수 없으니 옆 차선으로 비켜 가세요.'],
};

const HINTS: Record<HintKind, { keys: string; touch: string }> = {
  jump: { keys: '<kbd>스페이스</kbd>뛰어넘기', touch: '<i class="swipe up"></i>위로 밀어 뛰어넘기' },
  slide: { keys: '<kbd>↓</kbd>아래로 미끄러지기', touch: '<i class="swipe down"></i>아래로 밀어 미끄러지기' },
  lane: { keys: '<kbd>←</kbd><kbd>→</kbd>옆 차선으로', touch: '<i class="swipe side"></i>옆으로 밀어 비켜 가기' },
};

const pick = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`화면 요소가 없습니다: #${id}`);
  return element as T;
};

/** 화면 글자와 버튼. 값이 바뀔 때만 DOM을 건드려 달리는 동안의 부담을 줄인다. */
export class Ui {
  readonly stage = pick('stage');
  readonly canvas = pick<HTMLElement>('game-canvas') as unknown as HTMLCanvasElement;
  private readonly score = pick('score');
  private readonly best = pick('best');
  private readonly combo = pick('combo');
  private readonly comboTimes = pick('combo-times');
  private readonly comboLeft = pick('combo-left');
  private readonly lives = Array.from(document.querySelectorAll<SVGElement>('#lives .life'));
  private readonly moon = pick('moon');
  private readonly moonTime = pick('moon-time');
  private readonly moonLeft = pick('moon-left');
  private readonly toastBox = pick('toast');
  private readonly hintBox = pick('hint');
  private readonly title = pick('title');
  private readonly titleBest = pick('title-best');
  private readonly pauseScreen = pick('pause');
  private readonly overScreen = pick('over');
  private readonly muteButton = pick<HTMLButtonElement>('mute');
  private readonly pauseButton = pick<HTMLButtonElement>('pause-button');
  private readonly restartButton = pick<HTMLButtonElement>('restart');
  private readonly resumeButton = pick<HTMLButtonElement>('resume');
  private readonly notice = pick('notice');
  private readonly popBox = pick('pop');
  private leaving = 0;

  private shown = { score: -1, best: -1, lives: -1, multiplier: 0, moon: '', moonOn: false, ending: false, hint: '' };

  constructor(handlers: UiHandlers) {
    const press = (button: HTMLButtonElement, action: () => void): void => {
      button.addEventListener('click', () => {
        // 초점이 남아 있으면 다음 스페이스(점프)가 이 버튼을 다시 누르게 된다.
        button.blur();
        action();
      });
    };
    press(this.resumeButton, handlers.resume);
    press(pick<HTMLButtonElement>('pause-restart'), handlers.restart);
    press(this.restartButton, handlers.restart);
    press(this.pauseButton, handlers.pause);
    press(this.muteButton, handlers.mute);
    if (window.matchMedia('(pointer: coarse)').matches) this.setTouch(true);
    window.addEventListener('pointerdown', (event) => this.setTouch(event.pointerType === 'touch'), { capture: true });
  }

  get touch(): boolean {
    return this.stage.dataset.input === 'touch';
  }

  show(screen: Screen): void {
    const before = this.stage.dataset.screen;
    this.stage.dataset.screen = screen;
    this.pauseScreen.hidden = screen !== 'pause';
    this.pauseButton.setAttribute('aria-label', screen === 'pause' ? '계속 (P)' : '일시정지 (P)');
    this.overScreen.hidden = screen !== 'over';
    window.clearTimeout(this.leaving);
    if (screen === 'title') {
      this.title.hidden = false;
      this.title.classList.remove('leaving');
    } else if (before === 'title') {
      // 시작 화면은 카메라가 내려앉는 동안 천천히 물러난다.
      this.title.classList.add('leaving');
      this.leaving = window.setTimeout(() => (this.title.hidden = true), 460);
    } else {
      this.title.hidden = true;
    }
    if (screen === 'pause') this.resumeButton.focus({ preventScroll: true });
    if (screen !== 'play') this.hint(null);
  }

  setBest(best: number): void {
    if (best !== this.shown.best) {
      this.shown.best = best;
      this.best.textContent = number.format(best);
    }
    this.titleBest.hidden = best <= 0;
    this.titleBest.querySelector('span')!.textContent = number.format(best);
  }

  setMuted(muted: boolean): void {
    this.muteButton.classList.toggle('muted', muted);
    this.muteButton.setAttribute('aria-label', muted ? '소리 켜기 (M)' : '소리 끄기 (M)');
    this.muteButton.setAttribute('aria-pressed', String(muted));
  }

  /** 달리는 동안 매 프레임 */
  update(sim: RunSim, best: number): void {
    const { shown } = this;
    const score = sim.score;
    if (score !== shown.score) {
      shown.score = score;
      this.score.textContent = number.format(score);
      this.setBest(Math.max(best, score));
    }
    if (sim.lives !== shown.lives) {
      const lost = shown.lives > sim.lives;
      shown.lives = sim.lives;
      this.lives.forEach((life, i) => {
        // 오른쪽 끝부터 꺼진다
        const alive = i < sim.lives;
        life.classList.toggle('lost', !alive);
        if (lost && i === sim.lives) {
          life.animate([{ transform: 'scale(1.7)', fill: '#ff6a5c' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
        }
      });
    }

    const comboOn = sim.multiplier > 1;
    const multiplier = comboOn ? sim.multiplier : 1;
    if (multiplier !== shown.multiplier) {
      this.combo.classList.toggle('on', comboOn);
      if (comboOn) {
        this.comboTimes.textContent = `×${multiplier}`;
        if (multiplier > shown.multiplier) {
          this.comboTimes.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'cubic-bezier(.2,1.4,.4,1)' });
        }
      }
      shown.multiplier = multiplier;
    }
    if (comboOn) this.comboLeft.style.transform = `scaleX(${(sim.comboLeft / SCORE.comboWindow).toFixed(3)})`;

    const moonOn = sim.moonLeft > 0;
    if (moonOn !== shown.moonOn) {
      shown.moonOn = moonOn;
      this.moon.classList.toggle('on', moonOn);
    }
    const ending = moonOn && sim.moonLeft <= MOON.warn;
    if (ending !== shown.ending) {
      shown.ending = ending;
      this.moon.classList.toggle('ending', ending);
    }
    if (moonOn) {
      const left = `${(Math.ceil(sim.moonLeft * 10) / 10).toFixed(1)}초`;
      if (left !== shown.moon) {
        shown.moon = left;
        this.moonTime.textContent = left;
      }
      this.moonLeft.style.transform = `scaleX(${(sim.moonLeft / MOON.duration).toFixed(3)})`;
    }
  }

  /** 새 판: 지난 판의 표시를 모두 지운다. */
  reset(best: number): void {
    this.shown = { score: -1, best: -1, lives: LIVES, multiplier: 1, moon: '', moonOn: false, ending: false, hint: '' };
    for (const life of this.lives) {
      life.classList.remove('lost');
      life.getAnimations().forEach((animation) => animation.cancel());
    }
    this.combo.classList.remove('on');
    this.moon.classList.remove('on', 'ending');
    this.hintBox.classList.remove('on');
    this.toastBox.getAnimations().forEach((animation) => animation.cancel());
    this.popBox.getAnimations().forEach((animation) => animation.cancel());
    this.setBest(best);
  }

  /** 반딧불을 먹으면 여우 옆에서 점수가 톡 튀어 오른다. 이어 먹으면 같은 자리에서 새 점수로 바뀐다. */
  pop(points: number, x: number, y: number): void {
    this.popBox.textContent = `+${points}`;
    this.popBox.getAnimations().forEach((animation) => animation.cancel());
    const size = 1 + (points / SCORE.firefly - 1) * 0.16;
    const at = (dy: number, scale: number): string => `translate(${x.toFixed(1)}px, ${(y + dy).toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(2)})`;
    this.popBox.animate(
      [
        { transform: at(6, size * 1.35), opacity: 1 },
        { transform: at(0, size), opacity: 1, offset: 0.22 },
        { transform: at(-10, size), opacity: 1, offset: 0.6 },
        { transform: at(-30, size), opacity: 0 },
      ],
      { duration: 560, easing: 'ease-out' },
    );
  }

  toast(text: string, seconds = 1.5): void {
    this.toastBox.textContent = text;
    this.toastBox.getAnimations().forEach((animation) => animation.cancel());
    this.toastBox.animate(
      [
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none', offset: 0.14 },
        { opacity: 1, transform: 'none', offset: 0.74 },
        { opacity: 0, transform: 'translateY(-10px)' },
      ],
      { duration: seconds * 1000, easing: 'ease-out' },
    );
  }

  hint(kind: HintKind | null): void {
    const key = kind ?? '';
    if (key === this.shown.hint) return;
    this.shown.hint = key;
    if (kind) this.hintBox.innerHTML = this.touch ? HINTS[kind].touch : HINTS[kind].keys;
    this.hintBox.classList.toggle('on', kind !== null);
  }

  showResult(result: RunResult): void {
    pick('over-score').textContent = number.format(result.score);
    pick('over-best').textContent = number.format(result.best);
    pick('over-distance').textContent = `${number.format(result.distance)}m`;
    pick('over-fireflies').textContent = `${number.format(result.fireflies)}마리`;
    pick('over-streak').textContent = number.format(result.streak);
    const [what, how] = result.cause ? CAUSES[result.cause] : ['', ''];
    pick('over-what').textContent = what;
    pick('over-how').textContent = how;
    this.overScreen.classList.toggle('record', result.record);
    this.show('over');
  }

  /** 점프를 연타하던 손이 실수로 다시 시작하지 않도록, 잠시 뒤에야 버튼에 초점을 준다. */
  focusRestart(): void {
    this.restartButton.focus({ preventScroll: true });
  }

  /** 게임을 이어 갈 수 없을 때의 안내. null이면 지운다. */
  announce(message: string | null): void {
    this.notice.textContent = message ?? '';
    this.notice.hidden = message === null;
  }

  private setTouch(touch: boolean): void {
    this.stage.dataset.input = touch ? 'touch' : 'keys';
  }
}
