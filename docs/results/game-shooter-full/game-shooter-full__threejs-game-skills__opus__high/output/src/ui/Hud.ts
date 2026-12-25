import type { UpgradeDef, UpgradeId } from '../game/Upgrades';

export type ScreenName = 'title' | 'upgrade' | 'pause' | 'result' | 'none';

function $(sel: string): HTMLElement {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) throw new Error(`Missing element ${sel}`);
  return el;
}

export interface ResultData {
  victory: boolean;
  time: number;
  kills: number;
  accuracy: number;
  wave: string;
  score: number;
}

export interface ArrowTarget {
  x: number;
  y: number;
  angle: number;
  cls: string;
}

const RING_LEN = 163.36;

export class Hud {
  private readonly hpPips = $('#hp-pips');
  private readonly wave = $('#wave-value');
  private readonly remaining = $('#remaining-value');
  private readonly score = $('#score-value');
  private readonly timer = $('#timer-value');
  private readonly mute = $('#mute-value');
  private readonly badges = $('#upgrade-badges');
  private readonly bossBar = $('#boss-bar');
  private readonly bossFill = $('#boss-fill');
  private readonly bossPhase = $('#boss-phase');
  private readonly dashGauge = $('#dash-gauge');
  private readonly dashRing = $('#dash-ring');
  private readonly dashLabel = $('#dash-label');
  private readonly banner = $('#banner');
  private readonly bannerTitle = $('#banner-title');
  private readonly bannerSub = $('#banner-sub');
  private readonly cards = $('#cards');
  private readonly upgradeKicker = $('#upgrade-kicker');
  private readonly arrowsRoot = $('#arrows');
  private readonly reticle = $('#reticle');
  private readonly vignette = $('#hurt-vignette');
  private readonly flash = $('#flash-overlay');
  private readonly screens: Record<Exclude<ScreenName, 'none'>, HTMLElement> = {
    title: $('#screen-title'),
    upgrade: $('#screen-upgrade'),
    pause: $('#screen-pause'),
    result: $('#screen-result'),
  };
  private readonly arrows: HTMLElement[] = [];
  private bannerAnim: Animation | null = null;
  private last = { hp: -1, max: -1, wave: '', rem: -1, score: -1, time: -1, dash: -1, boss: -1 };
  current: ScreenName = 'title';

  constructor() {
    for (let i = 0; i < 18; i += 1) {
      const a = document.createElement('div');
      a.className = 'offscreen-arrow';
      this.arrowsRoot.appendChild(a);
      this.arrows.push(a);
    }
  }

  setHudVisible(on: boolean): void {
    document.body.classList.toggle('hud-on', on);
  }

  setPlaying(on: boolean): void {
    document.body.classList.toggle('playing', on);
  }

  setTouch(on: boolean): void {
    document.body.classList.toggle('touch', on);
  }

  show(name: ScreenName): void {
    this.current = name;
    for (const [key, el] of Object.entries(this.screens)) {
      el.classList.toggle('visible', key === name);
    }
  }

  setHp(hp: number, max: number): void {
    if (hp === this.last.hp && max === this.last.max) return;
    const lost = hp < this.last.hp;
    this.last.hp = hp;
    this.last.max = max;
    if (this.hpPips.childElementCount !== max) {
      this.hpPips.innerHTML = '';
      for (let i = 0; i < max; i += 1) this.hpPips.appendChild(document.createElement('i'));
    }
    const pips = this.hpPips.children;
    for (let i = 0; i < pips.length; i += 1) pips[i].classList.toggle('empty', i >= hp);
    this.hpPips.classList.toggle('low', hp <= 2);
    if (lost) {
      this.hpPips.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], {
        duration: 180,
      });
    }
  }

  setWave(label: string): void {
    if (label === this.last.wave) return;
    this.last.wave = label;
    this.wave.textContent = label;
  }

  setRemaining(n: number): void {
    if (n === this.last.rem) return;
    this.last.rem = n;
    this.remaining.textContent = String(n);
  }

  setScore(n: number): void {
    if (n === this.last.score) return;
    const up = n > this.last.score && this.last.score >= 0;
    this.last.score = n;
    this.score.textContent = n.toLocaleString('ko-KR');
    if (up) this.score.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 120 });
  }

  setTime(sec: number): void {
    const s = Math.floor(sec);
    if (s === this.last.time) return;
    this.last.time = s;
    this.timer.textContent = formatTime(s);
  }

  setMuted(m: boolean): void {
    this.mute.textContent = m ? '음소거 · M' : '소리 켜짐 · M';
    this.mute.classList.toggle('off', m);
  }

  setBadges(taken: Record<UpgradeId, number>, defs: UpgradeDef[]): void {
    const parts: string[] = [];
    for (const d of defs) {
      const n = taken[d.id];
      if (n > 0 && d.id !== 'heal') parts.push(`<span>${d.short}${n > 1 ? ` ×${n}` : ''}</span>`);
    }
    this.badges.innerHTML = parts.join('');
  }

  /** ratio 1 = ready */
  setDash(ratio: number, remaining: number): void {
    const q = Math.round(ratio * 100);
    if (q === this.last.dash) return;
    this.last.dash = q;
    this.dashRing.setAttribute('stroke-dashoffset', String(RING_LEN * (1 - ratio)));
    const ready = ratio >= 1;
    this.dashGauge.classList.toggle('cooling', !ready);
    this.dashLabel.textContent = ready ? '준비' : `${remaining.toFixed(1)}초`;
  }

  setBoss(visible: boolean, ratio: number, phase2: boolean, exposed: boolean): void {
    this.bossBar.classList.toggle('visible', visible);
    this.bossBar.classList.toggle('exposed', exposed);
    const q = Math.round(ratio * 400);
    if (q !== this.last.boss) {
      this.last.boss = q;
      this.bossFill.style.transform = `scaleX(${Math.max(0, ratio)})`;
    }
    this.bossPhase.textContent = exposed ? '· 코어 노출!' : phase2 ? '· 과부하' : '';
  }

  showBanner(title: string, sub = '', danger = false, duration = 1800): void {
    this.bannerTitle.textContent = title;
    this.bannerSub.textContent = sub;
    this.banner.classList.toggle('danger', danger);
    this.bannerAnim?.cancel();
    this.bannerAnim = this.banner.animate(
      [
        { opacity: 0, transform: 'translateX(-50%) scale(1.25)' },
        { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: 0.12 },
        { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: 0.8 },
        { opacity: 0, transform: 'translateX(-50%) scale(0.98)' },
      ],
      { duration, fill: 'forwards' },
    );
  }

  clearBanner(): void {
    this.bannerAnim?.cancel();
    this.bannerAnim = null;
  }

  showCards(options: UpgradeDef[], taken: Record<UpgradeId, number>, waveCleared: number, onPick: (i: number) => void): void {
    this.upgradeKicker.textContent = `웨이브 ${waveCleared} 정리 완료 · 다음: ${waveCleared >= 5 ? '관제 코어' : `웨이브 ${waveCleared + 1}`}`;
    this.cards.innerHTML = '';
    options.forEach((opt, i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      const stack = taken[opt.id] > 0 && opt.id !== 'heal' ? `보유 ${taken[opt.id]}단계` : '새 모듈';
      card.innerHTML = `<kbd class="key">${i + 1}</kbd><div class="icon"><svg viewBox="0 0 24 24">${opt.icon}</svg></div><div><h3>${opt.name}</h3><p>${opt.desc}</p></div><div class="stack">${stack}</div>`;
      card.addEventListener('click', () => onPick(i));
      this.cards.appendChild(card);
    });
  }

  armCard(i: number): void {
    const el = this.cards.children[i] as HTMLElement | undefined;
    el?.classList.add('armed');
  }

  showResult(d: ResultData): void {
    $('#result-kicker').textContent = d.victory ? '임무 완료 · 반응로 안정' : '임무 실패 · 기체 신호 소실';
    $('#result-title').textContent = d.victory ? '정거장 사수 성공' : '로봇 파괴됨';
    $('#result-sub').textContent = d.victory
      ? '관제 코어가 침묵했다. 반응로는 오늘도 푸르게 빛난다.'
      : '드론 떼가 반응로 구역을 장악했다. 강화 조합을 바꿔 다시 도전하자.';
    this.screens.result.querySelector('.panel')?.classList.toggle('defeat', !d.victory);
    $('#stat-time').textContent = formatTime(Math.floor(d.time));
    $('#stat-kills').textContent = String(d.kills);
    $('#stat-acc').textContent = `${Math.round(d.accuracy * 100)}%`;
    $('#stat-wave').textContent = d.wave;
    $('#stat-score').textContent = d.score.toLocaleString('ko-KR');
  }

  setReticle(x: number, y: number, firing: boolean): void {
    this.reticle.style.transform = `translate(${x}px, ${y}px) scale(${firing ? 0.85 : 1})`;
  }

  setArrows(targets: ArrowTarget[], count: number): void {
    for (let i = 0; i < this.arrows.length; i += 1) {
      const a = this.arrows[i];
      if (i < count) {
        const t = targets[i];
        a.style.display = 'block';
        a.style.transform = `translate(${t.x}px, ${t.y}px) rotate(${t.angle}rad)`;
        if (a.dataset.cls !== t.cls) {
          a.className = `offscreen-arrow ${t.cls}`;
          a.dataset.cls = t.cls;
        }
      } else if (a.style.display !== 'none') {
        a.style.display = 'none';
      }
    }
  }

  hurt(): void {
    this.vignette.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' });
  }

  whiteFlash(strength = 0.7, duration = 140): void {
    this.flash.animate([{ opacity: strength }, { opacity: 0 }], { duration, easing: 'ease-out' });
  }

  resetCache(): void {
    this.last = { hp: -1, max: -1, wave: '', rem: -1, score: -1, time: -1, dash: -1, boss: -1 };
  }
}

export function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
