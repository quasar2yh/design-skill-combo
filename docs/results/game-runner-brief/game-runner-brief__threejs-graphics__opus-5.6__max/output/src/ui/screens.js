/** 시작, 일시정지, 결과 화면 */
import { format, tailName } from './hud.js';

const $ = (id) => document.getElementById(id);

const RANKS = [
  { from: 9, name: '구미호' },
  { from: 6, name: '달빛 여우' },
  { from: 3, name: '숲의 여우' },
  { from: 0, name: '어린 여우' },
];

/** 나중에 화면에 뜰 글자. 글꼴을 미리 받는 데 쓴다. */
export const WORDS = `${RANKS.map((r) => r.name).join('')} 첫 두 세 네 다섯 여섯 일곱 여덟 아홉 번째 꼬리를 모두 되찾았습니다 하나를 잃었습니다 점수 새벽이 밝아 달빛이 스러집니다 여우불이 달로 돌아갑니다 0123456789,×`;

const clock = (seconds) => (seconds < 60 ? `${Math.floor(seconds)}초` : `${Math.floor(seconds / 60)}분 ${Math.floor(seconds % 60)}초`);

export class Screens {
  constructor(handlers) {
    $('start').addEventListener('click', handlers.start);
    $('resume').addEventListener('click', handlers.resume);
    $('quit').addEventListener('click', handlers.home);
    $('again').addEventListener('click', handlers.again);
    $('home').addEventListener('click', handlers.home);
    $('pause').addEventListener('click', handlers.pause);
    $('mute').addEventListener('click', handlers.mute);
  }

  show(name) {
    document.body.dataset.screen = name;
    $('paused').hidden = name !== 'paused';
    $('result').hidden = name !== 'result';
    document.activeElement?.blur();
    // 키보드만으로도 이어 갈 수 있게 단추로 초점을 옮긴다. 결과 화면은 급히 누르던 키에 넘어가지 않도록 조금 늦춘다.
    const focus = { paused: 'resume', result: 'again' }[name];
    if (focus) setTimeout(() => document.body.dataset.screen === name && $(focus).focus({ preventScroll: true }), name === 'result' ? 600 : 0);
  }

  ready() {
    $('start').disabled = false;
    $('start-label').textContent = '달리기 시작';
  }

  muted(on) {
    $('mute').setAttribute('aria-pressed', String(on));
    $('mute').setAttribute('aria-label', on ? '소리 켜기' : '소리 끄기');
  }

  result(world, best, isRecord) {
    const rank = RANKS.find((r) => world.bestTails >= r.from);
    $('rank').textContent = rank.name;
    $('seal').textContent = tailName(world.bestTails);
    $('ending').textContent = world.time > 150 ? '새벽이 밝아 달빛이 스러집니다' : '달빛이 다해 여우불이 달로 돌아갑니다';
    $('r-distance').textContent = `${format(world.distance)} m`;
    $('r-flies').textContent = `${format(world.collected)}마리`;
    $('r-tails').textContent = `${world.bestTails}개`;
    $('r-time').textContent = clock(world.time - world.dyingTime);
    const record = $('record');
    record.classList.toggle('new', isRecord);
    record.textContent = isRecord ? '새 기록입니다' : `최고 기록 ${format(best)}점`;
    this.count(Math.round(world.score));
  }

  /** 점수를 0에서부터 세어 올린다. */
  count(total) {
    const el = $('final-score');
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 900);
      el.textContent = format(total * (1 - (1 - t) ** 3));
      if (t < 1 && !$('result').hidden) requestAnimationFrame(step);
      else el.textContent = format(total);
    };
    requestAnimationFrame(step);
  }
}
