import { STICK_RADIUS } from '../core/input.ts';
import type { Input, StickView } from '../core/input.ts';
import type { ViewFrame } from '../render/stage.ts';
import { CFG, GATES } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import { BOSS_WAVE, UPGRADE_IDS } from '../sim/sim.ts';
import type { SimEvent } from '../sim/types.ts';
import { Kind } from '../sim/types.ts';
import { ARROW, DASH_ICON, ENEMY_ICON, PAUSE, SOUND_OFF, SOUND_ON, UPGRADE_ICON } from './icons.ts';
import { BOSS_HINT, comma, composition, ENEMY_LABEL, upgradeText, WAVE_HINT, waveTitle } from './text.ts';

export type Projector = (x: number, y: number, z: number, out: ViewFrame) => ViewFrame;

export function el<T extends HTMLElement>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`화면 요소를 찾지 못했습니다: ${selector}`);
  return found;
}

export function compositionHtml(wave: number): string {
  return composition(wave)
    .map((c) => `<span class="unit unit-${c.name}">${ENEMY_ICON[c.name]}${ENEMY_LABEL[c.name]} <b>${c.count}</b></span>`)
    .join('');
}

const RING = 2 * Math.PI * 44;
const MAX_ARROWS = 18;
const POPS = 12;

const HTML = `
<div class="hud-left">
  <div class="hp" role="img"><span class="hp-label">체력</span><span class="hp-cells">${'<i></i>'.repeat(CFG.player.hp)}</span></div>
  <div class="perks" aria-label="얻은 강화"></div>
</div>
<div class="hud-mid">
  <div class="wave-line"><span class="wave-name"></span><span class="wave-left">남은 적 <b>0</b></span></div>
  <div class="pips" aria-hidden="true">${'<i></i>'.repeat(BOSS_WAVE)}<i class="last"></i></div>
  <div class="bossbar">
    <div class="bossbar-track"><i class="ghost"></i><i class="fill"></i><span class="notch"></span></div>
    <div class="bossbar-state"></div>
  </div>
</div>
<div class="hud-right">
  <div class="score" aria-label="점수">0</div>
  <div class="hud-buttons">
    <button class="icon-btn" data-act="mute" type="button"></button>
    <button class="icon-btn" data-act="pause" type="button" aria-label="일시정지">${PAUSE}</button>
  </div>
</div>
<div class="arrows" aria-hidden="true">${`<span class="arrow">${ARROW}</span>`.repeat(MAX_ARROWS)}</div>
<div class="pops" aria-hidden="true">${'<span class="pop"></span>'.repeat(POPS)}</div>
<div class="banner" role="status" aria-live="polite">
  <div class="banner-title"></div>
  <div class="banner-units"></div>
  <div class="banner-hint"></div>
</div>
<button class="skip" type="button" data-act="skip"><span class="skip-count"></span><span class="skip-label">바로 고르기 <kbd>Enter</kbd></span></button>
<div class="stick stick-left" aria-hidden="true"><i></i></div>
<div class="stick stick-right" aria-hidden="true"><i></i></div>
<button class="dash" type="button" data-act="dash" aria-label="대시">
  <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="dash-track" cx="50" cy="50" r="44"/><circle class="dash-fill" cx="50" cy="50" r="44" stroke-dasharray="${RING}" transform="rotate(-90 50 50)"/></svg>
  <span class="dash-icon">${DASH_ICON}</span>
  <kbd>스페이스</kbd>
</button>`;

interface ArrowBin {
  weight: number;
  x: number;
  y: number;
  a: number;
  kind: string;
}

/** 전투 중 화면. 값이 바뀔 때만 DOM을 건드린다 */
export class Hud {
  readonly root: HTMLElement;
  private readonly cells: HTMLElement[];
  private readonly pips: HTMLElement[];
  private readonly arrows: HTMLElement[];
  private readonly pops: HTMLElement[];
  private readonly bins: (ArrowBin | null)[] = new Array<ArrowBin | null>(28).fill(null);
  private readonly refs;
  private readonly cache = new Map<string, string | number | boolean>();
  private readonly frame: ViewFrame = { x: 0, y: 0, inside: false };
  private bannerTimer = 0;
  private popNext = 0;
  private shownScore = 0;
  private ghost = 0;
  private readonly gateWarn = [0, 0, 0, 0];
  private width = 1;
  private height = 1;
  touch = false;

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'hud';
    this.root.innerHTML = HTML;
    parent.append(this.root);
    const r = this.root;
    this.cells = [...r.querySelectorAll<HTMLElement>('.hp-cells i')];
    this.pips = [...r.querySelectorAll<HTMLElement>('.pips i')];
    this.arrows = [...r.querySelectorAll<HTMLElement>('.arrow')];
    this.pops = [...r.querySelectorAll<HTMLElement>('.pop')];
    this.refs = {
      hp: el(r, '.hp'),
      perks: el(r, '.perks'),
      waveName: el(r, '.wave-name'),
      left: el(r, '.wave-left b'),
      leftBox: el(r, '.wave-left'),
      score: el(r, '.score'),
      mute: el(r, '[data-act="mute"]'),
      bossbar: el(r, '.bossbar'),
      bossFill: el(r, '.bossbar .fill'),
      bossGhost: el(r, '.bossbar .ghost'),
      bossState: el(r, '.bossbar-state'),
      banner: el(r, '.banner'),
      bannerTitle: el(r, '.banner-title'),
      bannerUnits: el(r, '.banner-units'),
      bannerHint: el(r, '.banner-hint'),
      skip: el(r, '.skip'),
      skipCount: el(r, '.skip-count'),
      dash: el(r, '.dash'),
      dashFill: r.querySelector<SVGCircleElement>('.dash-fill')!,
      stickLeft: el(r, '.stick-left'),
      stickRight: el(r, '.stick-right'),
    };
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  /** 값이 달라졌을 때만 apply를 부른다 */
  private set(key: string, value: string | number | boolean, apply: () => void): void {
    if (this.cache.get(key) === value) return;
    this.cache.set(key, value);
    apply();
  }

  setMuted(muted: boolean): void {
    this.refs.mute.innerHTML = muted ? SOUND_OFF : SOUND_ON;
    this.refs.mute.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
  }

  reset(): void {
    this.cache.clear();
    this.shownScore = 0;
    this.ghost = 0;
    this.gateWarn.fill(0);
    this.bannerTimer = 0;
    this.refs.banner.classList.remove('on');
    for (const p of this.pops) p.classList.remove('on');
    this.refs.score.textContent = '0';
  }

  private banner(kind: string, title: string, units: string, hint: string, seconds: number): void {
    const b = this.refs.banner;
    b.className = `banner ${kind}`;
    this.refs.bannerTitle.textContent = title;
    this.refs.bannerUnits.innerHTML = units;
    this.refs.bannerHint.textContent = hint;
    void b.offsetWidth; // 같은 배너가 이어져도 등장 동작을 처음부터 다시 재생한다
    b.classList.add('on');
    this.bannerTimer = seconds;
  }

  onEvent(e: SimEvent, sim: Sim, project: Projector): void {
    switch (e.type) {
      case 'waveStart':
        if (e.boss) this.banner('boss', waveTitle(e.wave), '', BOSS_HINT, 3.4);
        else this.banner('wave', waveTitle(e.wave), compositionHtml(e.wave), WAVE_HINT[e.wave] ?? '', 2.9);
        break;
      case 'waveClear':
        this.banner('clear', `${waveTitle(e.wave)} 정리`, `<span class="unit">+${comma(e.bonus)}점</span>`, e.noHit ? '한 번도 맞지 않아 500점을 더 받았습니다' : '', 2.6);
        break;
      case 'bossPhase2':
        this.banner('boss small', '관제 코어 폭주', '', '패턴이 빨라집니다', 1.8);
        break;
      case 'gateWarn':
        this.gateWarn[e.gate] = 1.5;
        break;
      case 'kill':
        if (e.score > 0) this.pop(e.x, e.z, `+${e.score}`, project);
        break;
      case 'playerHit':
        this.refs.hp.classList.remove('hurt');
        void this.refs.hp.offsetWidth;
        this.refs.hp.classList.add('hurt');
        break;
      case 'dashReady':
        this.refs.dash.classList.remove('ping');
        void this.refs.dash.offsetWidth;
        this.refs.dash.classList.add('ping');
        break;
      default:
        break;
    }
    void sim;
  }

  private pop(x: number, z: number, text: string, project: Projector): void {
    const f = project(x, 1.8, z, this.frame);
    if (!f.inside) return;
    const p = this.pops[this.popNext];
    this.popNext = (this.popNext + 1) % POPS;
    p.textContent = text;
    p.style.left = `${f.x.toFixed(0)}px`;
    p.style.top = `${f.y.toFixed(0)}px`;
    p.classList.remove('on');
    void p.offsetWidth;
    p.classList.add('on');
  }

  update(sim: Sim, input: Input, project: Projector, dt: number): void {
    const p = sim.player;
    const R = this.refs;

    this.set('hp', p.hp, () => {
      this.cells.forEach((c, i) => c.classList.toggle('off', i >= p.hp));
      R.hp.classList.toggle('low', p.hp <= 1);
      R.hp.setAttribute('aria-label', `체력 ${p.hp} / ${CFG.player.hp}`);
    });

    const boss = sim.wave === BOSS_WAVE;
    this.set('wave', sim.wave, () => {
      R.waveName.textContent = waveTitle(sim.wave);
      this.pips.forEach((pip, i) => {
        pip.classList.toggle('done', i < sim.wave);
        pip.classList.toggle('now', i === sim.wave);
      });
      this.root.classList.toggle('boss', boss);
    });
    const left = sim.remaining();
    this.set('left', left, () => {
      R.left.textContent = String(left);
    });

    // 점수는 짧게 굴러 올라간다
    if (this.shownScore !== sim.run.score) {
      const gap = sim.run.score - this.shownScore;
      this.shownScore = Math.abs(gap) < 3 ? sim.run.score : this.shownScore + gap * (1 - Math.exp(-dt * 12));
      const text = comma(this.shownScore);
      this.set('score', text, () => {
        R.score.textContent = text;
      });
    }

    const cd = sim.stats.dashCooldown;
    const fill = p.dashCd > 0 ? 1 - p.dashCd / cd : 1;
    this.set('dash', Math.round(fill * 120), () => {
      R.dashFill.style.strokeDashoffset = String(RING * (1 - fill));
    });
    this.set('dashReady', fill >= 1, () => R.dash.classList.toggle('ready', fill >= 1));

    const perks = UPGRADE_IDS.map((id) => sim.owned[id]).join();
    this.set('perks', perks, () => {
      R.perks.innerHTML = UPGRADE_IDS.filter((id) => sim.owned[id] > 0 && id !== 'heal')
        .map((id) => `<span class="perk" title="${upgradeText(id, sim).name}">${UPGRADE_ICON[id]}${sim.owned[id] > 1 ? `<b>×${sim.owned[id]}</b>` : ''}</span>`)
        .join('');
    });

    if (boss) this.updateBoss(sim, dt);

    this.bannerTimer -= dt;
    if (this.bannerTimer <= 0 && R.banner.classList.contains('on')) R.banner.classList.remove('on');

    const resting = sim.phase === 'rest';
    this.set('rest', resting, () => R.skip.classList.toggle('on', resting));
    if (resting) {
      const s = Math.max(1, Math.ceil(sim.phaseTimer));
      this.set('restCount', s, () => {
        R.skipCount.textContent = `강화 선택까지 ${s}초`;
      });
    }

    this.updateArrows(sim, project, dt);
    this.updateStick(R.stickLeft, input.left);
    this.updateStick(R.stickRight, input.right);
  }

  private updateBoss(sim: Sim, dt: number): void {
    const b = sim.boss;
    const R = this.refs;
    const entering = b.active && b.state === 'enter';
    // 들어오는 동안 체력 막대가 차오른다
    const hp = !b.active ? 0 : entering ? b.progress : b.hp / CFG.boss.hp;
    this.ghost = hp > this.ghost ? hp : this.ghost + (hp - this.ghost) * (1 - Math.exp(-dt * 3));
    this.set('bossHp', Math.round(hp * 1000), () => {
      R.bossFill.style.transform = `scaleX(${hp})`;
    });
    this.set('bossGhost', Math.round(this.ghost * 1000), () => {
      R.bossGhost.style.transform = `scaleX(${this.ghost})`;
    });
    const state = !b.active ? '정지' : entering ? '접근 중' : b.state === 'roar' ? '폭주' : b.open ? '코어 노출 · 지금 쏘세요' : '장갑 닫힘';
    this.set('bossState', state, () => {
      R.bossState.textContent = state;
      R.bossbar.classList.toggle('open', b.open);
    });
  }

  private updateStick(node: HTMLElement, s: StickView): void {
    const key = node.classList.contains('stick-left') ? 'stickL' : 'stickR';
    this.set(`${key}on`, s.active, () => node.classList.toggle('on', s.active));
    if (!s.active) {
      this.set(`${key}pos`, 'idle', () => {
        node.style.transform = '';
        (node.firstElementChild as HTMLElement).style.transform = '';
      });
      return;
    }
    const pos = `${s.cx.toFixed(0)},${s.cy.toFixed(0)},${s.x.toFixed(2)},${s.y.toFixed(2)}`;
    this.set(`${key}pos`, pos, () => {
      node.style.transform = `translate(${s.cx}px, ${s.cy}px)`;
      (node.firstElementChild as HTMLElement).style.transform = `translate(${s.x * STICK_RADIUS}px, ${s.y * STICK_RADIUS}px)`;
    });
  }

  /**
   * 화면 밖 적의 방향. 같은 방향에 여러 기가 있으면 화살표 하나로 묶고 크기로 수를 나타낸다.
   * 곧 열릴 게이트도 같은 자리에 깜빡이는 화살표로 미리 알린다.
   */
  private updateArrows(sim: Sim, project: Projector, dt: number): void {
    this.bins.fill(null);
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    // 위쪽은 체력·웨이브 표시, 아래쪽은 대시 게이지(휴대폰은 엄지가 가리는 자리)를 피한다
    // 세로 화면에서는 표시가 여러 줄로 쌓이므로 더 내린다(styles.css의 세로 배치와 같은 조건)
    const stacked = h > w && w <= 720;
    const top = !stacked ? 100 : sim.wave === BOSS_WAVE ? 196 : 150;
    const pad = 30;
    const bottom = this.touch && h > w ? 196 : pad;
    const dashTop = h - 132;
    const f = this.frame;

    const put = (x: number, z: number, weight: number, kind: string): void => {
      project(x, 0.9, z, f);
      const m = 14;
      if (f.inside && f.x > m && f.x < w - m && f.y > m && f.y < h - m) return;
      let dx = f.x - cx;
      let dy = f.y - cy;
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
      const l = Math.hypot(dx, dy) || 1;
      dx /= l;
      dy /= l;
      // 화면 테두리 안쪽 사각형과 만나는 점
      const sx = (dx > 0 ? w - pad - cx : cx - pad) / Math.max(1e-4, Math.abs(dx));
      const sy = (dy > 0 ? h - bottom - cy : cy - top) / Math.max(1e-4, Math.abs(dy));
      let s = Math.min(sx, sy);
      if (!this.touch && dy > 0 && Math.abs(dx * s) < 70 && cy + dy * s > dashTop) s = (dashTop - cy) / dy;
      const a = Math.atan2(dy, dx);
      const bin = Math.floor(((a + Math.PI) / (Math.PI * 2)) * this.bins.length) % this.bins.length;
      const prev = this.bins[bin];
      if (prev) {
        prev.weight += weight;
        if (kind === 'boss' || kind === 'gate') prev.kind = kind;
      } else {
        this.bins[bin] = { weight, x: cx + dx * s, y: cy + dy * s, a, kind };
      }
    };

    for (const g of GATES) {
      this.gateWarn[g.id] = Math.max(0, this.gateWarn[g.id] - dt);
      if (this.gateWarn[g.id] > 0) put(g.dx * CFG.arena.half, g.dz * CFG.arena.half, 1.4, 'gate');
    }
    for (const e of sim.enemies) {
      if (!e.active) continue;
      put(e.x, e.z, e.kind === Kind.Mini ? 0.6 : 1, e.kind === Kind.Sniper ? 'sniper' : e.kind === Kind.Rusher ? 'rusher' : 'splitter');
    }
    if (sim.boss.active) put(sim.boss.x, sim.boss.z, 4, 'boss');

    let n = 0;
    for (const bin of this.bins) {
      if (!bin || n >= MAX_ARROWS) continue;
      const node = this.arrows[n];
      const scale = Math.min(1.7, 0.86 + bin.weight * 0.14);
      node.style.transform = `translate(${bin.x.toFixed(1)}px, ${bin.y.toFixed(1)}px) rotate(${(bin.a + Math.PI / 2).toFixed(3)}rad) scale(${scale.toFixed(2)})`;
      if (node.dataset.kind !== bin.kind) node.dataset.kind = bin.kind;
      if (!node.classList.contains('on')) node.classList.add('on');
      n += 1;
    }
    for (let i = n; i < MAX_ARROWS; i += 1) {
      if (this.arrows[i].classList.contains('on')) this.arrows[i].classList.remove('on');
    }
  }
}
