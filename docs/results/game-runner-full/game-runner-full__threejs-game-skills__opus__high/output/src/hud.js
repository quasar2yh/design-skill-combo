// DOM HUD/화면 전환. 게임 규칙은 갖지 않고, Game이 넘겨주는 상태만 그린다(변경 시에만 DOM 갱신).
import { CONFIG } from './config.js';

const $ = (id) => document.getElementById(id);

export class Hud {
  constructor() {
    this.el = {
      hud: $('hud'),
      score: $('score'),
      bestHud: $('best-hud'),
      hudRecord: $('hud-record'),
      combo: $('combo'),
      comboMult: $('combo-mult'),
      comboCount: $('combo-count'),
      comboFill: $('combo-fill'),
      lives: $('lives'),
      power: $('power'),
      powerFill: $('power-fill'),
      powerTime: $('power-time'),
      speed: $('speed'),
      distance: $('distance'),
      toast: $('toast'),
      flash: $('flash'),
      mute: $('btn-mute'),
      title: $('screen-title'),
      pause: $('screen-pause'),
      over: $('screen-over'),
      bestTitle: $('best-title'),
      newRecord: $('new-record'),
      finalScore: $('final-score'),
      finalBest: $('final-best'),
      stDistance: $('st-distance'),
      stFireflies: $('st-fireflies'),
      stCombo: $('st-combo'),
      stTime: $('st-time'),
    };
    this.cache = {};
    this.lifeEls = [];
    for (let i = 0; i < CONFIG.lives; i++) {
      const s = document.createElement('span');
      s.className = 'life';
      this.el.lives.appendChild(s);
      this.lifeEls.push(s);
    }
    this.toastTimer = 0;
  }

  set(key, value, fn) {
    if (this.cache[key] === value) return;
    this.cache[key] = value;
    fn(value);
  }

  showScreen(name) {
    const { title, pause, over, hud } = this.el;
    title.classList.toggle('is-hidden', name !== 'title');
    pause.classList.toggle('is-hidden', name !== 'paused');
    over.classList.toggle('is-hidden', name !== 'gameover');
    hud.classList.toggle('is-hidden', name === 'title');
    const shown = { title, paused: pause, gameover: over }[name];
    if (shown) {
      shown.classList.remove('fade-in');
      void shown.offsetWidth;
      shown.classList.add('fade-in');
      const btn = shown.querySelector('.cta');
      btn?.focus({ preventScroll: true });
    }
  }

  setBest(best) {
    this.el.bestTitle.textContent = best.toLocaleString('ko-KR');
  }

  setMuted(m) {
    this.el.mute.classList.toggle('muted', m);
    this.el.mute.setAttribute('aria-pressed', String(m));
  }

  /** 매 프레임 */
  update(s) {
    const e = this.el;
    this.set('score', s.score, (v) => {
      e.score.textContent = v.toLocaleString('ko-KR');
    });
    this.set('best', Math.max(s.best, s.score), (v) => (e.bestHud.textContent = v.toLocaleString('ko-KR')));
    this.set('rec', s.newRecord, (v) => e.hudRecord.classList.toggle('is-hidden', !v));
    this.set('lives', s.lives, (v) => {
      this.lifeEls.forEach((el, i) => {
        const lost = i >= v;
        if (lost && !el.classList.contains('lost')) {
          el.classList.add('lose-anim');
          setTimeout(() => el.classList.remove('lose-anim'), 520);
        }
        el.classList.toggle('lost', lost);
      });
    });
    const comboOn = s.mult >= 2 && s.comboLeft > 0;
    this.set('comboOn', comboOn, (v) => e.combo.classList.toggle('on', v));
    this.set('mult', s.mult, (v) => {
      e.comboMult.textContent = v;
      e.combo.classList.toggle('max', v >= CONFIG.comboMaxMult);
    });
    this.set('streak', s.streak, (v) => (e.comboCount.textContent = v));
    this.set('comboFill', Math.round((s.comboLeft / CONFIG.comboWindow) * 100), (v) => (e.comboFill.style.transform = `scaleX(${v / 100})`));

    const powerOn = s.power > 0;
    this.set('powerOn', powerOn, (v) => e.power.classList.toggle('is-off', !v));
    this.set('powerWarn', powerOn && s.power <= CONFIG.powerWarn, (v) => e.power.classList.toggle('warn', v));
    this.set('powerT', powerOn ? s.power.toFixed(1) : '', (v) => (e.powerTime.textContent = v ? `${v}초` : ''));
    this.set('powerFill', Math.round((s.power / CONFIG.powerDuration) * 200), (v) => (e.powerFill.style.transform = `scaleX(${v / 200})`));

    this.set('speed', s.speed.toFixed(1), (v) => (e.speed.textContent = v));
    this.set('dist', Math.floor(s.dist), (v) => (e.distance.textContent = v.toLocaleString('ko-KR')));
  }

  bumpScore() {
    const el = this.el.score;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  toast(text, sub = '', gold = false) {
    const t = this.el.toast;
    t.innerHTML = '';
    t.append(text);
    if (sub) {
      const s = document.createElement('small');
      s.textContent = sub;
      t.append(s);
    }
    t.classList.toggle('gold', gold);
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
  }

  clearToast() {
    this.el.toast.classList.remove('show');
  }

  hitFlash(k) {
    this.el.flash.style.opacity = k.toFixed(2);
  }

  showGameOver(r) {
    const e = this.el;
    e.finalScore.textContent = r.score.toLocaleString('ko-KR');
    e.finalBest.textContent = r.best.toLocaleString('ko-KR');
    e.newRecord.classList.toggle('is-hidden', !r.newRecord);
    e.stDistance.textContent = `${Math.floor(r.dist).toLocaleString('ko-KR')} m`;
    e.stFireflies.textContent = `${r.fireflies}개`;
    e.stCombo.textContent = `×${r.maxMult}`;
    const sec = Math.floor(r.time);
    e.stTime.textContent = sec >= 60 ? `${Math.floor(sec / 60)}분 ${sec % 60}초` : `${sec}초`;
    this.showScreen('gameover');
  }

  resetRun() {
    this.cache = {};
    this.clearToast();
    this.hitFlash(0);
    this.lifeEls.forEach((el) => el.classList.remove('lost', 'lose-anim'));
  }
}
