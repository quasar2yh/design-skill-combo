// 플레이 중 정보: 체력, 웨이브, 남은 적, 점수, 대시 게이지, 보스 체력, 안내 문구, 조준점.
// 값이 달라졌을 때만 DOM을 건드립니다.

import { CONFIG } from '../config.js';
import { TOTAL_WAVES } from '../sim/director.js';
import { clamp, damp, formatNumber } from '../util.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id);

// 새로 등장하는 적의 대처법을 웨이브 안내에 한 줄로 붙입니다.
const WAVE_TIPS = {
  1: '돌진 드론: 거리를 두고 쏘세요',
  2: '저격 드론: 붉은 조준선이 굵어지면 대시하세요',
  3: '분열 드론: 둘로 갈라지니 몰리기 전에 부수세요',
  5: '여기만 넘기면 보스입니다',
};
const BOSS_TIP = '장갑이 열리는 빈틈에 공격하세요';

const BOSS_STATE = { enter: '접근 중', open: '장갑 열림, 지금 공격', dying: '파괴됨' };

export class Hud {
  constructor(world) {
    this.world = world;
    this.el = {
      hp: $('hp'),
      center: document.querySelector('.hud-center'),
      track: $('wave-track'),
      name: $('wave-name'),
      left: $('wave-left'),
      bossBox: $('boss-box'),
      bossState: $('boss-state'),
      bossFill: $('boss-fill'),
      bossLag: $('boss-lag'),
      score: $('score'),
      build: $('build'),
      dash: $('dash'),
      dashRing: $('dash-ring'),
      dashTime: $('dash-time'),
      touchDash: $('t-dash'),
      touchRing: $('t-dash-ring'),
      banner: $('banner'),
      bannerTitle: $('banner-title'),
      bannerTip: $('banner-tip'),
      reticle: $('reticle'),
      reticleRing: $('reticle-dash'),
      reticleBack: document.querySelector('#reticle .r-back'),
      reticleCross: document.querySelector('#reticle .cross'),
      reticleHit: $('reticle-hit'),
    };
    this.cells = Array.from({ length: CONFIG.player.hp }, () => this.el.hp.appendChild(document.createElement('i')));
    this.steps = Array.from({ length: TOTAL_WAVES }, () => this.el.track.appendChild(document.createElement('li')));
    this.listen(world);
    this.reset();
  }

  reset() {
    this.last = {};
    this.shownScore = 0;
    this.bossLag = 1;
    this.waveTotal = 1;
    this.waveBest = 0;
    this.el.build.innerHTML = '';
    this.el.banner.classList.remove('show');
    this.cells.forEach((c) => (c.className = ''));
    this.update(0);
  }

  /** 직전 값과 다를 때만 실행 */
  set(key, value, apply) {
    if (this.last[key] === value) return;
    const before = this.last[key];
    this.last[key] = value;
    apply(value, before);
  }

  listen(w) {
    w.on('reset', () => this.reset());
    w.on('waveStart', (e) => {
      this.waveTotal = Math.max(1, w.director.remaining);
      this.waveBest = 0;
      if (e.boss) this.banner('마지막: 관제 코어', BOSS_TIP, true, 3.2);
      else this.banner(`웨이브 ${e.wave}`, WAVE_TIPS[e.wave] || '', false, WAVE_TIPS[e.wave] ? 3.4 : 2);
    });
    w.on('waveClear', (e) => this.banner(`웨이브 ${e.wave} 정리`, `보너스 ${formatNumber(e.bonus)}점`, false, 2.4));
    w.on('bossPhase', () => this.banner('관제 코어 과열', '패턴이 빨라집니다', true, 2));
    w.on('upgrade', () => this.renderBuild());
    w.on('enemyHit', (e) => this.hitMarker(e.dead));
    w.on('bossHit', (e) => !e.armored && this.hitMarker(false));
    w.on('shoot', () => {
      this.el.reticleCross.animate([{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 95, easing: 'ease-out' });
    });
    w.on('dashReady', () => {
      this.el.dash.classList.remove('ready-now');
      void this.el.dash.offsetWidth;
      this.el.dash.classList.add('ready-now');
    });
  }

  banner(title, tip, threat, hold) {
    const b = this.el.banner;
    this.el.bannerTitle.textContent = title;
    this.el.bannerTip.textContent = tip;
    b.style.setProperty('--hold', `${hold}s`);
    b.classList.toggle('threat', threat);
    b.classList.remove('show');
    void b.offsetWidth;
    b.classList.add('show');
  }

  hitMarker(kill) {
    this.el.reticleHit.animate(
      [
        { opacity: 1, transform: `scale(${kill ? 1.5 : 1.05})` },
        { opacity: 0, transform: 'scale(0.9)' },
      ],
      { duration: kill ? 230 : 120, easing: 'ease-out' },
    );
  }

  renderBuild() {
    const s = this.world.stats;
    this.el.build.innerHTML = ['fireRate', 'split', 'pierce', 'speed', 'dash']
      .filter((id) => s[id])
      .map((id) => `<li>${icon(id)}${s[id] > 1 ? `×${s[id]}` : ''}</li>`)
      .join('');
  }

  /** 가운데 위쪽 정보가 끝나는 높이(px). 화면 가장자리 화살표가 글자와 겹치지 않게 하는 데 씁니다. */
  get topEdge() {
    return this.el.center.getBoundingClientRect().bottom;
  }

  moveReticle(x, y) {
    this.el.reticle.style.transform = `translate(${x}px, ${y}px)`;
  }

  update(dt) {
    const w = this.world;
    const p = w.player;
    const d = w.director;
    const el = this.el;

    this.set('hp', p.hp, (hp, before) => {
      this.cells.forEach((c, i) => {
        c.classList.toggle('off', i >= hp);
        c.classList.toggle('lost', before !== undefined && i >= hp && i < before);
        c.classList.toggle('gain', before !== undefined && i < hp && i >= before);
      });
      el.hp.classList.toggle('low', hp === 1);
    });

    const wave = Math.max(1, d.wave);
    this.set('wave', wave, () => {
      el.name.textContent = wave === TOTAL_WAVES ? '마지막 웨이브' : `웨이브 ${wave}/${TOTAL_WAVES}`;
      this.steps.forEach((s, i) => {
        s.classList.toggle('done', i < wave - 1);
        s.classList.toggle('now', i === wave - 1);
      });
    });

    const resting = w.phase === 'rest' || w.phase === 'upgrade';
    const remaining = d.remaining;
    const left = w.phase === 'rest' ? `강화 선택까지 ${Math.ceil(Math.max(0, d.restT))}초` : resting ? '정리 완료' : `남은 적 ${remaining}`;
    this.set('left', left, (v) => (el.left.textContent = v));

    // 진행 막대는 분열로 적이 늘어도 뒤로 가지 않습니다.
    const boss = w.boss;
    let progress = 1 - remaining / this.waveTotal;
    if (wave === TOTAL_WAVES) progress = boss.active || w.phase === 'won' ? 1 - boss.hp / CONFIG.boss.hp : 0;
    if (resting || w.phase === 'won') progress = 1;
    this.waveBest = Math.max(this.waveBest, clamp(progress, 0, 1));
    this.set('progress', Math.round(this.waveBest * 100), (v) => this.steps[wave - 1].style.setProperty('--p', `${v}%`));

    // 점수는 빠르게 굴러 올라갑니다.
    this.shownScore = Math.abs(w.score - this.shownScore) < 4 ? w.score : damp(this.shownScore, w.score, 16, dt);
    this.set('score', Math.round(this.shownScore), (v) => (el.score.textContent = formatNumber(v)));
    this.set('target', w.score, (v, before) => {
      if (before !== undefined && v > before) el.score.animate([{ transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 170, easing: 'ease-out' });
    });

    // 대시 게이지: 비워졌다가 차오릅니다.
    const cooling = p.dashCd > 0;
    const ready = cooling ? 1 - p.dashCd / w.dashCooldown : 1;
    this.set('dash', Math.round(ready * 200), () => {
      const offset = 100 * (1 - ready);
      el.dashRing.style.strokeDashoffset = offset;
      el.touchRing.style.strokeDashoffset = offset;
      el.reticleRing.style.strokeDashoffset = offset;
    });
    this.set('cooling', cooling, (v) => {
      el.dash.classList.toggle('cooling', v);
      el.touchDash.classList.toggle('cooling', v);
      el.reticleRing.style.opacity = v ? 1 : 0;
      el.reticleBack.style.opacity = v ? 1 : 0;
    });
    this.set('dashTime', cooling ? (Math.ceil(p.dashCd * 10) / 10).toFixed(1) : '', (v) => (el.dashTime.textContent = v));

    // 보스
    const showBoss = boss.active;
    this.set('bossBox', showBoss, (v) => {
      el.bossBox.hidden = !v;
      this.bossLag = 1;
      this.onLayout?.();
    });
    if (showBoss) {
      const k = clamp(boss.hp / CONFIG.boss.hp, 0, 1);
      this.bossLag = boss.state === 'enter' ? 1 : Math.max(k, damp(this.bossLag, k, 3.2, dt));
      this.set('bossHp', Math.round(k * 1000), () => (el.bossFill.style.transform = `scaleX(${k})`));
      this.set('bossLag', Math.round(this.bossLag * 1000), (v) => (el.bossLag.style.transform = `scaleX(${v / 1000})`));
      this.set('bossState', BOSS_STATE[boss.state] || '장갑 닫힘', (v) => (el.bossState.textContent = v));
      this.set('bossOpen', boss.state === 'open', (v) => el.bossState.classList.toggle('open', v));
    }
  }
}
