import { CFG } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import { BOSS_WAVE } from '../sim/sim.ts';
import { compositionHtml, el } from './hud.ts';
import { MOUSE_LEFT, MOUSE_MOVE, UPGRADE_ICON } from './icons.ts';
import { clock, comma, DEATH_TIP, upgradeText, waveTitle } from './text.ts';

const TITLE = `
<section class="screen title" data-screen="title">
  <h1><span>반응로</span><span>사수</span></h1>
  <p class="lead">해킹당한 드론 떼가 몰려옵니다. <br />정비 로봇 한 대로 3분을 버티세요.</p>
  <button class="btn primary big" type="button" data-act="start">출격</button>
  <p class="best"></p>
  <ul class="keys for-mouse">
    <li><span class="caps"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>이동</li>
    <li><span class="caps glyph">${MOUSE_MOVE}</span>조준</li>
    <li><span class="caps glyph">${MOUSE_LEFT}</span>누르고 있으면 사격</li>
    <li><span class="caps"><kbd>스페이스</kbd></span>대시 (무적)</li>
    <li><span class="caps"><kbd>P</kbd></span>일시정지</li>
    <li><span class="caps"><kbd>M</kbd></span>음소거</li>
  </ul>
  <ul class="keys for-touch">
    <li>왼쪽 화면을 밀어 이동</li>
    <li>오른쪽 화면을 밀어 조준, 사격은 자동</li>
    <li>대시 버튼으로 회피 (무적)</li>
  </ul>
  <p class="notice"></p>
</section>`;

const CHOOSE = `
<section class="screen choose" data-screen="choose" aria-label="강화 선택">
  <header>
    <h2>강화 하나를 고르세요</h2>
    <p class="next"></p>
  </header>
  <div class="cards"></div>
</section>`;

const PAUSE = `
<section class="screen pause" data-screen="pause" role="dialog" aria-label="일시정지">
  <div class="panel">
    <h2>일시정지</h2>
    <div class="menu">
      <button class="btn primary" type="button" data-act="resume">계속하기</button>
      <button class="btn" type="button" data-act="restart">처음부터 다시</button>
      <button class="btn toggle" type="button" data-act="mute" aria-pressed="true"><span>소리</span><b></b></button>
      <button class="btn toggle" type="button" data-act="shake" aria-pressed="true"><span>화면 흔들림</span><b></b></button>
      <button class="btn" type="button" data-act="title">시작 화면으로</button>
    </div>
  </div>
</section>`;

const RESULT = `
<section class="screen result" data-screen="result" aria-label="결과">
  <div class="result-body">
    <h2></h2>
    <p class="result-line"></p>
    <div class="total"><span>점수</span><strong></strong><em></em></div>
    <dl class="facts"></dl>
    <dl class="breakdown"></dl>
    <div class="actions">
      <button class="btn primary" type="button" data-act="restart">다시 시작</button>
      <button class="btn" type="button" data-act="title">시작 화면으로</button>
    </div>
  </div>
</section>`;

export type ScreenName = 'title' | 'choose' | 'pause' | 'result';

export class Screens {
  /** 강화 카드를 고를 수 있게 되기까지 남은 시간. 사격하던 손이 카드를 잘못 누르는 것을 막는다 */
  cardLock = 0;
  current: ScreenName | null = null;

  private readonly nodes: Record<ScreenName, HTMLElement>;
  private readonly root: HTMLElement;

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'screens';
    this.root.innerHTML = TITLE + CHOOSE + PAUSE + RESULT;
    parent.append(this.root);
    const node = (name: ScreenName): HTMLElement => el(this.root, `[data-screen="${name}"]`);
    this.nodes = { title: node('title'), choose: node('choose'), pause: node('pause'), result: node('result') };
    for (const n of Object.values(this.nodes)) n.inert = true;
  }

  show(name: ScreenName | null, focus: boolean): void {
    this.current = name;
    for (const [key, node] of Object.entries(this.nodes)) {
      const on = key === name;
      node.classList.toggle('on', on);
      node.inert = !on;
    }
    if (!name) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      return;
    }
    // 키보드만으로도 메뉴를 쓸 수 있게 첫 버튼에 포커스를 준다
    if (focus && name !== 'choose') this.nodes[name].querySelector<HTMLElement>('.btn.primary')?.focus({ preventScroll: true });
  }

  /** 시작 화면 맨 아래에 작게 띄우는 안내 */
  setNotice(text: string): void {
    el(this.nodes.title, '.notice').textContent = text;
  }

  setBest(best: number): void {
    el(this.nodes.title, '.best').textContent = best > 0 ? `최고 점수 ${comma(best)}` : '';
  }

  setToggles(muted: boolean, shake: boolean): void {
    const apply = (act: string, on: boolean): void => {
      const b = el(this.nodes.pause, `[data-act="${act}"]`);
      b.setAttribute('aria-pressed', String(on));
      el(b, 'b').textContent = on ? '켬' : '끔';
    };
    apply('mute', !muted);
    apply('shake', shake);
  }

  buildCards(sim: Sim): void {
    const next = sim.wave + 1;
    el(this.nodes.choose, '.next').innerHTML =
      next === BOSS_WAVE
        ? `다음은 보스 <b>${waveTitle(next)}</b>`
        : `다음 <b>${waveTitle(next)}</b>${compositionHtml(next)}`;
    el(this.nodes.choose, '.cards').innerHTML = sim.offered
      .map((id, i) => {
        const t = upgradeText(id, sim);
        const owned = sim.owned[id];
        return `<button class="card" type="button" data-act="pick" data-index="${i}" style="--i:${i}">
          <kbd>${i + 1}</kbd>
          <span class="card-icon">${UPGRADE_ICON[id]}</span>
          <span class="card-text"><strong>${t.name}</strong>
          <span class="card-desc">${t.desc}</span>
          <span class="card-change"><span>${t.before}</span><i>→</i><b>${t.after}</b></span></span>
          ${owned > 0 && id !== 'heal' ? `<span class="card-owned">이미 ${owned}번 골랐습니다</span>` : ''}
        </button>`;
      })
      .join('');
    this.cardLock = 0.45;
    this.nodes.choose.classList.add('locked');
  }

  markPicked(index: number): void {
    this.nodes.choose.querySelectorAll('.card').forEach((c, i) => c.classList.toggle('picked', i === index));
  }

  tick(dt: number): void {
    if (this.cardLock <= 0) return;
    this.cardLock -= dt;
    if (this.cardLock <= 0) this.nodes.choose.classList.remove('locked');
  }

  /** previousBest: 이번 판 전의 최고 점수(없으면 0) */
  buildResult(sim: Sim, won: boolean, previousBest: number): void {
    const r = sim.run;
    const n = this.nodes.result;
    n.classList.toggle('won', won);
    el(n, 'h2').textContent = won ? '반응로를 지켰습니다' : '작동 정지';
    el(n, '.result-line').textContent = won
      ? sim.player.hp === CFG.player.hp
        ? '로봇도 반응로도 멀쩡합니다.'
        : `체력 ${sim.player.hp}칸을 남기고 관제 코어를 멈췄습니다.`
      : `${sim.wave === BOSS_WAVE ? '관제 코어 앞에서' : `${waveTitle(sim.wave)}에서`} 멈췄습니다. ${DEATH_TIP[sim.lastCause]}`;
    el(n, '.total strong').textContent = comma(r.score);
    el(n, '.total em').textContent =
      previousBest <= 0 ? '' : r.score > previousBest ? '최고 점수를 새로 썼습니다' : `최고 점수 ${comma(previousBest)}`;
    const row = ([k, v]: [string, string]): string => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    el(n, '.facts').innerHTML = (
      [
        ['생존 시간', clock(r.time)],
        ['처치 수', `${r.kills}기`],
        ['명중률', `${Math.round(sim.accuracy * 100)}%`],
      ] as [string, string][]
    ).map(row).join('');
    const parts: [string, number][] = [
      ['처치 점수', r.killScore],
      ['웨이브 점수', r.waveScore],
      ['체력 점수', r.hpScore],
      ['명중률 점수', r.accuracyScore],
    ];
    el(n, '.breakdown').innerHTML = parts.filter(([, v]) => v > 0).map(([k, v]) => row([k, comma(v)])).join('');
  }
}
