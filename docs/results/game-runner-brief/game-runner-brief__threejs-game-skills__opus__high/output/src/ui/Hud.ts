function $(sel: string): HTMLElement {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) throw new Error(`Missing element ${sel}`);
  return el;
}

export type Screen = 'title' | 'playing' | 'paused' | 'gameover';

export type HudState = {
  score: number;
  fireflies: number;
  distance: number;
  multiplier: number;
  timeLeft: number;
  dawnProgress: number;
  speed: number;
  lives: number;
  dash: number;
  dashing: boolean;
};

export type ResultState = {
  win: boolean;
  reason: string;
  score: number;
  best: number;
  newBest: boolean;
  fireflies: number;
  distance: number;
  time: number;
  maxMultiplier: number;
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** DOM HUD + menu screens. Only writes text when values change. */
export class Hud {
  private readonly hud = $('#hud');
  private readonly title = $('#title-screen');
  private readonly pause = $('#pause-screen');
  private readonly over = $('#gameover-screen');
  private readonly score = $('#score-value');
  private readonly fireflies = $('#firefly-value');
  private readonly distance = $('#distance-value');
  private readonly combo = $('#combo-value');
  private readonly comboChip = $('#combo-chip');
  private readonly time = $('#time-value');
  private readonly speed = $('#speed-value');
  private readonly dawnFill = $('#dawn-fill');
  private readonly dawnMarker = $('#dawn-marker');
  private readonly lives = Array.from(document.querySelectorAll<HTMLElement>('#lives .life'));
  readonly dashButton = $('#dash-button') as HTMLButtonElement;
  private readonly dashFill = $('#dash-fill');
  private readonly dashText = $('#dash-text');
  private readonly toast = $('#toast');
  private readonly vignette = $('#hit-vignette');
  private readonly cache = new Map<HTMLElement, string>();
  private toastTimer = 0;
  private lastLives = 3;
  private lastScore = 0;

  showScreen(screen: Screen): void {
    this.title.classList.toggle('hidden', screen !== 'title');
    this.pause.classList.toggle('hidden', screen !== 'paused');
    this.over.classList.toggle('hidden', screen !== 'gameover');
    this.hud.classList.toggle('hidden', screen === 'title');
    const focusTarget =
      screen === 'title' ? '#start-button' : screen === 'paused' ? '#resume-button' : screen === 'gameover' ? '#restart-button' : null;
    if (focusTarget) $(focusTarget).focus({ preventScroll: true });
    else (document.querySelector('#game-canvas') as HTMLElement | null)?.focus({ preventScroll: true });
  }

  setBest(best: number): void {
    $('#title-best').textContent = best.toLocaleString('ko-KR');
  }

  update(s: HudState, delta: number): void {
    this.set(this.score, Math.floor(s.score).toLocaleString('ko-KR'));
    if (Math.floor(s.score / 10) !== Math.floor(this.lastScore / 10) && s.score - this.lastScore >= 10) {
      this.score.classList.add('pop');
      window.setTimeout(() => this.score.classList.remove('pop'), 110);
    }
    this.lastScore = s.score;
    this.set(this.fireflies, String(s.fireflies));
    this.set(this.distance, Math.floor(s.distance).toLocaleString('ko-KR'));
    this.set(this.combo, `×${s.multiplier}`);
    this.comboChip.classList.toggle('hot', s.multiplier >= 3);
    this.set(this.time, fmtTime(s.timeLeft));
    this.set(this.speed, String(Math.round(s.speed * 3.6)));
    const pct = `${(s.dawnProgress * 100).toFixed(1)}%`;
    if (this.cache.get(this.dawnFill) !== pct) {
      this.cache.set(this.dawnFill, pct);
      this.dawnFill.style.width = pct;
      this.dawnMarker.style.left = pct;
    }

    if (s.lives !== this.lastLives) {
      this.lives.forEach((el, i) => {
        const lost = i >= s.lives;
        if (lost && !el.classList.contains('lost')) {
          el.classList.add('shake');
          window.setTimeout(() => el.classList.remove('shake'), 460);
        }
        el.classList.toggle('lost', lost);
      });
      this.lastLives = s.lives;
    }

    const ready = s.dash >= 1 && !s.dashing;
    this.dashButton.disabled = !ready;
    this.dashButton.classList.toggle('ready', ready);
    this.dashButton.classList.toggle('active', s.dashing);
    const fill = `${Math.round(Math.min(1, s.dash) * 100)}%`;
    if (this.cache.get(this.dashFill) !== fill) {
      this.cache.set(this.dashFill, fill);
      this.dashFill.style.width = fill;
    }
    this.set(
      this.dashText,
      s.dashing ? '여우불 발동 중!' : ready ? '여우불 준비! (Shift)' : `여우불 ${Math.floor(Math.min(1, s.dash) * 100)}%`,
    );

    if (this.toastTimer > 0) {
      this.toastTimer -= delta;
      if (this.toastTimer <= 0) this.toast.classList.remove('show');
    }
  }

  resetLives(count: number): void {
    this.lastLives = count;
    this.lastScore = 0;
    this.lives.forEach((el) => el.classList.remove('lost', 'shake'));
  }

  showToast(text: string, kind: 'good' | 'danger' | 'info' = 'info', seconds = 1.4): void {
    this.toast.textContent = text;
    this.toast.classList.remove('good', 'danger');
    if (kind !== 'info') this.toast.classList.add(kind);
    this.toast.classList.add('show');
    this.toastTimer = seconds;
  }

  clearToast(): void {
    this.toastTimer = 0;
    this.toast.classList.remove('show');
  }

  flashHit(): void {
    this.vignette.classList.add('on');
    window.setTimeout(() => this.vignette.classList.remove('on'), 60);
  }

  showResult(r: ResultState): void {
    $('#result-eyebrow').textContent = r.win ? '새벽 도착' : '달리기 종료';
    $('#result-title').textContent = r.win ? '새벽이 밝았어요!' : '정령불이 모두 꺼졌어요';
    $('#result-reason').textContent = r.reason;
    $('#result-score').textContent = Math.floor(r.score).toLocaleString('ko-KR');
    $('#result-best').classList.toggle('hidden', !r.newBest);
    $('#result-fireflies').textContent = String(r.fireflies);
    $('#result-distance').textContent = `${Math.floor(r.distance).toLocaleString('ko-KR')} m`;
    $('#result-time').textContent = fmtTime(r.time);
    $('#result-combo').textContent = `×${r.maxMultiplier}`;
    $('#result-best-score').textContent = Math.floor(r.best).toLocaleString('ko-KR');
  }

  private set(el: HTMLElement, text: string): void {
    if (this.cache.get(el) === text) return;
    this.cache.set(el, text);
    el.textContent = text;
  }
}
