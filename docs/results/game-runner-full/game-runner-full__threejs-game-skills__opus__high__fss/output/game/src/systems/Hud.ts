// DOM HUD and screens. Reads game state each frame and only touches the DOM
// when a displayed value actually changes.

export type Screen = 'title' | 'playing' | 'paused' | 'gameover' | 'dying';

export interface HudState {
  score: number;
  best: number;
  lives: number;
  combo: number; // multiplier 1..3
  powerRemaining: number;
  powerDuration: number;
  powerWarn: boolean;
  newRecord: boolean;
  chain: number;
  /** 0..1 of the 1 s combo window still open (drives the combo gauge). */
  comboLeft: number;
  danger: boolean; // last life left
}

export interface Results {
  score: number;
  best: number;
  distance: number;
  fireflies: number;
  maxCombo: number;
  time: number;
  newRecord: boolean;
}

const fmt = new Intl.NumberFormat('ko-KR');

function el<T extends HTMLElement = HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node as T;
}

export class Hud {
  private readonly hud = el('hud');
  private readonly score = el('score-value');
  private readonly best = el('best-value');
  private readonly record = el('hud-record');
  private readonly combo = el('combo');
  private readonly comboValue = el('combo-value');
  private readonly comboChain = el('combo-chain');
  private readonly comboFill = el('combo-fill');
  private readonly powerRing = el('power-ring-fill') as unknown as SVGCircleElement;
  private readonly pauseScore = el('pause-score');
  private lastScore = 0;
  private countUp = 0;
  private resultScore = 0;
  private readonly popupLayer = el('popups');
  private readonly popupPool: HTMLElement[] = [];
  private popupCursor = 0;
  private readonly popupSlots: Array<{ x: number; y: number; until: number }> = [];
  private readonly power = el('power');
  private readonly powerTime = el('power-time');
  private readonly powerFill = el('power-fill');
  private readonly lives = Array.from(document.querySelectorAll<HTMLElement>('#lives .life'));
  private readonly toastEl = el('toast');
  private readonly flash = el('flash');
  private readonly vignette = el('vignette');
  private readonly titleScreen = el('title-screen');
  private readonly pauseScreen = el('pause-screen');
  private readonly overScreen = el('gameover-screen');
  readonly muteButton = el<HTMLButtonElement>('mute-button');
  readonly pauseButton = el<HTMLButtonElement>('pause-button');
  readonly startButton = el<HTMLButtonElement>('start-button');
  readonly resumeButton = el<HTMLButtonElement>('resume-button');
  readonly pauseRestartButton = el<HTMLButtonElement>('pause-restart-button');
  readonly restartButton = el<HTMLButtonElement>('restart-button');

  private shown: Record<string, string | number | boolean> = {};

  constructor() {
    // Touch devices get a touch call to action (keyboard wording stays on desktop).
    if (window.matchMedia?.('(pointer: coarse)').matches) this.startButton.textContent = '화면을 탭해서 시작';
  }

  setScreen(screen: Screen): void {
    if (screen === 'paused') this.pauseScore.textContent = fmt.format(this.lastScore);
    // A fast restart (guard 550 ms < 0.7 s count-up) must not leave the result
    // counter ticking under the new run.
    if (screen !== 'gameover') cancelAnimationFrame(this.countUp);
    this.titleScreen.classList.toggle('hidden', screen !== 'title');
    this.pauseScreen.classList.toggle('hidden', screen !== 'paused');
    this.overScreen.classList.toggle('hidden', screen !== 'gameover');
    this.hud.classList.toggle('hidden', screen === 'title');
    document.body.dataset.screen = screen;
  }

  setTitleBest(best: number): void {
    el('title-best').textContent = fmt.format(best);
  }

  update(state: HudState): void {
    this.lastScore = state.score;
    this.set('score', state.score, () => (this.score.textContent = fmt.format(state.score)));
    this.set('best', state.best, () => (this.best.textContent = fmt.format(state.best)));
    this.set('record', state.newRecord, () => this.record.classList.toggle('hidden', !state.newRecord));
    this.set('lives', state.lives, () => {
      this.lives.forEach((life, i) => life.classList.toggle('lost', i >= state.lives));
    });
    this.set('combo', state.combo, () => {
      const prev = Number(this.combo.dataset.mult ?? 1);
      this.combo.dataset.mult = String(state.combo);
      this.combo.classList.toggle('hidden', state.combo < 2);
      this.combo.classList.toggle('max', state.combo >= 3);
      this.comboValue.textContent = `×${state.combo}`;
      if (state.combo > prev) {
        // Tier-up: a big elastic pop with a glow flare (×3 hits harder).
        const big = state.combo >= 3;
        this.combo.animate(
          [
            { transform: `scale(${big ? 1.9 : 1.6})`, filter: 'brightness(2.2)' },
            { transform: 'scale(0.92)', filter: 'brightness(1.2)', offset: 0.55 },
            { transform: 'scale(1)', filter: 'brightness(1)' },
          ],
          { duration: big ? 380 : 300, easing: 'ease-out' },
        );
      }
    });
    this.set('chain', state.chain, () => {
      this.comboChain.textContent = state.chain >= 3 && state.combo >= 2 ? `${state.chain}연속` : '';
    });
    if (state.combo >= 2) this.comboFill.style.transform = `scaleX(${Math.max(0, Math.min(1, state.comboLeft)).toFixed(3)})`;
    this.set('danger', state.danger, () => {
      this.vignette.classList.toggle('is-danger', state.danger);
      document.body.dataset.danger = state.danger ? '1' : '0';
    });
    const powerOn = state.powerRemaining > 0;
    this.set('powerOn', powerOn, () => {
      this.power.classList.toggle('hidden', !powerOn);
      this.vignette.classList.toggle('is-power', powerOn);
    });
    this.set('powerWarn', state.powerWarn, () => {
      this.power.classList.toggle('warn', state.powerWarn);
      this.vignette.classList.toggle('is-warn', state.powerWarn);
    });
    if (powerOn) {
      const tenths = Math.ceil(state.powerRemaining * 10) / 10;
      this.set('powerTime', tenths, () => {
        this.powerTime.textContent = `${tenths.toFixed(1)}초`;
      });
      const frac = Math.max(0, state.powerRemaining / state.powerDuration);
      this.powerFill.style.transform = `scaleX(${frac})`;
      this.powerRing.style.strokeDashoffset = `${(100 * (1 - frac)).toFixed(1)}`;
    }
  }

  punchScore(multiplier = 1): void {
    const s = 1.1 + multiplier * 0.06;
    this.score.animate(
      [{ transform: `scale(${s})`, color: '#ffe9a8' }, { transform: 'scale(1)' }],
      { duration: 150 + multiplier * 30, easing: 'ease-out' },
    );
  }

  /** Floating world-anchored text (screen px). Pooled DOM nodes, no allocation per pickup. */
  popup(text: string, x: number, y: number, tone: '' | 'x2' | 'x3' | 'moon' | 'hint' = '', rise = 46, duration = 650): void {
    let node = this.popupPool[this.popupCursor];
    if (!node) {
      node = document.createElement('div');
      this.popupLayer.appendChild(node);
      this.popupPool[this.popupCursor] = node;
    }
    // Stack instead of overlapping a popup that is still on screen nearby.
    const now = performance.now();
    // Stack DOWNWARD (over road already passed), never up into the read zone;
    // past two levels the oldest slot is simply reused.
    for (let step = 0; step < 2; step += 1) {
      const hit = this.popupSlots.some((p) => p.until > now && Math.abs(p.x - x) < 80 && Math.abs(p.y - y) < 26);
      if (!hit) break;
      y += 28;
    }
    this.popupSlots[this.popupCursor] = { x, y, until: now + duration * 0.45 };
    this.popupCursor = (this.popupCursor + 1) % 14;
    node.textContent = text;
    node.className = `popup ${tone}`;
    node.getAnimations().forEach((a) => a.cancel());
    const base = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) translate(-50%, -50%)`;
    const pop = tone === 'x3' ? 1.5 : tone === 'x2' ? 1.3 : 1.15;
    node.animate(
      [
        { opacity: 0, transform: `${base} scale(0.6)` },
        { opacity: 1, transform: `${base} translateY(-${rise * 0.25}px) scale(${pop})`, offset: 0.16 },
        { opacity: 1, transform: `${base} translateY(-${rise * 0.6}px) scale(1)`, offset: 0.6 },
        { opacity: 0, transform: `${base} translateY(-${rise}px) scale(0.95)` },
      ],
      { duration, easing: 'ease-out' },
    );
  }

  clearPopups(): void {
    this.popupSlots.length = 0;
    for (const node of this.popupPool) node.getAnimations().forEach((a) => a.cancel());
  }

  /** The life icon that was just lost bursts and goes dark. */
  loseLife(remaining: number): void {
    const icon = this.lives[remaining];
    icon?.animate(
      [
        { transform: 'rotate(-45deg) scale(1)', boxShadow: '0 0 30px 12px rgba(255, 110, 70, 0.95)', borderColor: '#ff8a6a', offset: 0 },
        { transform: 'rotate(-45deg) scale(2.1)', boxShadow: '0 0 40px 16px rgba(255, 90, 60, 0.6)', borderColor: '#ff8a6a', offset: 0.25 },
        { transform: 'rotate(-45deg) scale(0.85)', boxShadow: '0 0 0 0 rgba(255, 90, 60, 0)', borderColor: 'rgba(207, 227, 255, 0.3)' },
      ],
      { duration: 520, easing: 'ease-out' },
    );
  }

  hitFlash(): void {
    this.flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    this.hud.animate(
      [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }],
      { duration: 200 },
    );
  }

  toast(text: string, tone: '' | 'gold' | 'danger' = '', duration = 1100): void {
    this.toastEl.textContent = text;
    this.toastEl.className = `toast ${tone}`;
    this.toastEl.getAnimations().forEach((a) => a.cancel());
    this.toastEl.animate(
      [
        { opacity: 0, transform: 'translate(-50%, -30%) scale(0.9)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.15 },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.75 },
        { opacity: 0, transform: 'translate(-50%, -70%) scale(1)' },
      ],
      { duration, easing: 'ease-out' },
    );
  }

  clearToast(): void {
    this.toastEl.getAnimations().forEach((a) => a.cancel());
  }

  setMuted(muted: boolean): void {
    this.muteButton.classList.toggle('muted', muted);
    this.muteButton.setAttribute('aria-label', muted ? '소리 켜기 (M)' : '소리 끄기 (M)');
  }

  showResults(results: Results): void {
    // Count the score up (0.7 s); the final text is always the exact score.
    const finalScore = el('final-score');
    this.resultScore = results.score;
    cancelAnimationFrame(this.countUp);
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 700);
      const eased = 1 - Math.pow(1 - k, 3);
      finalScore.textContent = fmt.format(k >= 1 ? results.score : Math.round(results.score * eased));
      if (k < 1) this.countUp = requestAnimationFrame(tick);
    };
    finalScore.textContent = fmt.format(0);
    this.countUp = requestAnimationFrame(tick);
    el('final-best').textContent = fmt.format(results.best);
    el('final-distance').textContent = `${fmt.format(Math.floor(results.distance))}m`;
    el('final-fireflies').textContent = fmt.format(results.fireflies);
    el('final-combo').textContent = `×${results.maxCombo}`;
    const minutes = Math.floor(results.time / 60);
    const seconds = Math.floor(results.time % 60);
    el('final-time').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    el('new-record').classList.toggle('hidden', !results.newRecord);
  }

  /** Jump the result count-up to the exact score (QA captures of the game-over screen). */
  finishCountUp(): void {
    cancelAnimationFrame(this.countUp);
    el('final-score').textContent = fmt.format(this.resultScore);
  }

  /** Forget cached values so the next update() rewrites everything. */
  invalidate(): void {
    this.shown = {};
  }

  private set(key: string, value: string | number | boolean, apply: () => void): void {
    if (this.shown[key] === value) return;
    this.shown[key] = value;
    apply();
  }
}
