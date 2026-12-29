// 시작 · 강화 선택 · 일시정지 · 결과 화면

import { CONFIG } from '../config.js';
import { TOTAL_WAVES } from '../sim/director.js';
import { formatNumber, formatTime } from '../util.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id);
const BEST_KEY = 'reactor-watch:best';

const ENEMY_NAMES = [
  ['charger', '돌진'],
  ['sniper', '저격'],
  ['splitter', '분열'],
];

// 마지막으로 맞은 공격에 맞춘 한 줄 조언
const LOSS_TIPS = {
  charger: '돌진 드론에 부딪혔습니다. 뒤로 물러나며 쏘고, 둘러싸이면 대시로 빠져나오세요.',
  mini: '작은 돌진 드론에 부딪혔습니다. 분열 드론은 멀리 있을 때 부수세요.',
  splitter: '분열 드론에 부딪혔습니다. 느리고 단단하니 멀리서 먼저 쏘세요.',
  sniper: '저격 드론과 부딪혔습니다.',
  bolt: '저격 탄에 맞았습니다. 달리는 앞쪽을 겨누니, 조준선이 굵어지면 대시하거나 방향을 바꾸세요.',
  orb: '원형 탄막에 맞았습니다. 멀리 떨어질수록 탄 사이가 넓어집니다.',
  boss: '관제 코어에 부딪혔습니다. 바닥에 붉은 길이 보이면 옆으로 비키세요.',
};

/** 이어질 웨이브의 구성: "분열 4, 돌진 8" */
function waveSummary(n) {
  if (n >= TOTAL_WAVES) return '관제 코어(보스)';
  return ENEMY_NAMES.map(([key, name]) => [name, CONFIG.waves[n - 1].reduce((sum, squad) => sum + (squad[key] || 0), 0)])
    .filter(([, count]) => count)
    .map(([name, count]) => `${name} ${count}`)
    .join(', ');
}

const readBest = () => {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || null;
  } catch {
    return null;
  }
};
const writeBest = (value) => {
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(value));
  } catch {
    // 저장소가 막힌 브라우저에서는 최고 기록만 남지 않습니다.
  }
};

export class Screens {
  /** handlers: { start, resume, restart, pick(id), hover } */
  constructor(handlers) {
    this.handlers = handlers;
    this.name = 'loading';
    this.shownAt = 0;
    this.cards = [];
    this.locked = false;
    const press = (id, fn) => $(id).addEventListener('click', () => fn());
    press('btn-start', handlers.start);
    press('btn-resume', handlers.resume);
    press('btn-restart', handlers.restart);
    press('btn-again', () => this.guard(0.4) && handlers.restart());
    this.renderTitleBest();
  }

  show(name) {
    if (name === this.name) return;
    this.name = name;
    this.shownAt = performance.now();
    document.activeElement?.blur?.();
    document.body.dataset.screen = name;
    if (name === 'title') this.renderTitleBest();
  }

  /** 전투 중에 갑자기 뜨는 화면(강화 · 결과)에서는 뜨자마자 들어온 입력을 흘려보냅니다. 연타하던 클릭이 카드를 고르지 않게 합니다. */
  guard(seconds) {
    return performance.now() - this.shownAt > seconds * 1000;
  }

  /** Enter: 지금 화면의 기본 동작 */
  confirm() {
    if (this.name === 'title') this.handlers.start();
    else if (this.name === 'pause') this.handlers.resume();
    else if (this.name === 'result' && this.guard(0.4)) this.handlers.restart();
  }

  /** 시작 화면에서 제목 묶음과 조작 안내 사이의 빈 구간(화면 높이에 대한 비율) */
  titleGap() {
    const guide = [...document.querySelectorAll('#screen-title .controls')].find((el) => el.offsetHeight);
    return {
      top: document.querySelector('.title-block').getBoundingClientRect().bottom / innerHeight,
      bottom: guide.getBoundingClientRect().top / innerHeight,
    };
  }

  renderTitleBest() {
    const best = readBest();
    const el = $('title-best');
    el.hidden = !best;
    if (best) el.textContent = `최고 점수 ${formatNumber(best.score)}`;
  }

  // ── 강화 선택 ──

  showUpgrade(choices, world) {
    const next = world.director.wave + 1;
    $('up-next').textContent = `다음 ${next >= TOTAL_WAVES ? '상대' : `웨이브 ${next}`}: ${waveSummary(next)}`;
    const box = $('cards');
    box.innerHTML = '';
    box.classList.remove('locked');
    this.locked = false;
    this.cards = choices.map((u, i) => {
      const [from, to, unit] = u.preview(world.stats, world);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.innerHTML = `
        <span class="num">${i + 1}</span>
        ${icon(u.id)}
        <span class="what"><span class="name">${u.name}<b>${u.gain}</b></span><span class="effect">${u.effect}</span></span>
        <span class="change"><span>${unit}</span><span class="from">${from}</span><span aria-label="에서">→</span><span class="to">${to}</span></span>`;
      card.addEventListener('click', () => this.pick(i));
      card.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && !this.locked && this.handlers.hover());
      box.append(card);
      return { el: card, id: u.id };
    });
    this.show('upgrade');
  }

  pick(i) {
    const card = this.cards[i];
    if (!card || this.locked || this.name !== 'upgrade' || !this.guard(0.3)) return;
    this.locked = true;
    $('cards').classList.add('locked');
    card.el.classList.add('picked');
    this.handlers.pick(card.id);
  }

  // ── 결과 ──

  showResult(world, cause) {
    const won = world.phase === 'won';
    const hp = world.player.hp;
    $('result-title').textContent = won ? '반응로를 지켰습니다' : '정비 로봇이 멈췄습니다';
    const reached = world.director.wave >= TOTAL_WAVES ? '관제 코어' : `웨이브 ${world.director.wave}`;
    $('result-lead').textContent = won
      ? `관제 코어를 부쉈습니다. 남은 체력 ${hp}칸이 점수에 더해졌습니다.`
      : `${reached}까지 버텼습니다. ${LOSS_TIPS[cause] || ''}`;
    $('r-time').textContent = formatTime(world.time);
    $('r-kills').textContent = formatNumber(world.kills);
    $('r-acc').textContent = `${Math.round(world.accuracy * 100)}%`;

    const best = readBest();
    const isBest = world.score > 0 && (!best || world.score > best.score);
    if (isBest) writeBest({ score: world.score });
    const el = $('result-best');
    el.hidden = !isBest && !best; // 첫 판을 0점으로 끝내면 보여 줄 기록이 없습니다
    el.classList.toggle('new', isBest);
    el.textContent = isBest ? '최고 점수를 새로 썼습니다' : `최고 점수 ${formatNumber(best?.score)}`;
    this.countUp($('r-score'), world.score);
    this.show('result');
  }

  countUp(el, value) {
    const t0 = performance.now();
    const run = () => {
      const k = Math.min(1, (performance.now() - t0) / 900);
      el.textContent = formatNumber(value * (1 - (1 - k) ** 3));
      if (k < 1 && this.countId === id) requestAnimationFrame(run);
    };
    const id = (this.countId = (this.countId || 0) + 1);
    run();
  }
}
