/** 달리는 동안의 정보. 값이 바뀐 곳만 다시 쓴다. */
import { PLAY } from '../config.js';
import { clamp } from '../core/math.js';

const $ = (id) => document.getElementById(id);
const number = new Intl.NumberFormat('ko-KR');
export const format = (n) => number.format(Math.round(n));

const COUNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
export const tailName = (n) => `${COUNT[n]} 꼬리`;
const ORDINAL = ['', '첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];

/** 비율 f(0..1)만큼 찬 달. 오른쪽부터 이지러진다. */
function moonPath(f) {
  const r = 30;
  const k = clamp(f, 0, 1);
  if (k <= 0.005) return '';
  const rx = Math.abs(1 - 2 * k) * r;
  return `M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${k > 0.5 ? 0 : 1} 0 ${-r}Z`;
}

const HINTS = {
  side: { keys: ['←', '→'], text: '붉은 가시덤불은 옆으로 비켜 가세요', mouse: '마우스를 옆으로 움직여 가시덤불을 비켜 가세요', touch: '옆으로 밀어 가시덤불을 비켜 가세요' },
  jump: { keys: ['↑', 'Space'], text: '쓰러진 나무는 뛰어넘으세요', mouse: '왼쪽 클릭으로 쓰러진 나무를 뛰어넘으세요', touch: '위로 밀어 쓰러진 나무를 뛰어넘으세요' },
  slide: { keys: ['↓'], text: '걸쳐진 나무 아래로 미끄러지세요', mouse: '오른쪽 클릭으로 걸쳐진 나무 아래를 지나세요', touch: '아래로 밀어 걸쳐진 나무 밑을 지나세요' },
};

export class Hud {
  constructor() {
    this.cache = {};
    this.life = document.querySelector('.hud-life');
    this.buildFan();
  }

  buildFan() {
    // 부채처럼 펼친 아홉 꼬리. 바닥 가운데에서 뻗어 나온다.
    const svg = $('tail-fan');
    const shape = 'M66 72C59 56 57 34 66 8C75 34 73 56 66 72Z';
    const order = [4, 5, 3, 6, 2, 7, 1, 8, 0]; // 가운데부터 바깥으로 찬다
    svg.innerHTML = Array.from({ length: 9 }, (_, i) => {
      const angle = (i - 4) * 16.5;
      return `<g transform="rotate(${angle} 66 72)"><clipPath id="tc${i}"><rect x="52" y="6" width="28" height="68"/></clipPath>
        <path class="tail-base" d="${shape}"/><path class="tail-fill" clip-path="url(#tc${i})" d="${shape}"/></g>`;
    }).join('');
    const groups = [...svg.querySelectorAll('g')];
    this.fan = order.map((i) => ({ group: groups[i], rect: groups[i].querySelector('rect') }));
  }

  text(id, value) {
    if (this.cache[id] === value) return;
    this.cache[id] = value;
    $(id).textContent = value;
  }

  setBest(best) {
    $('best-line').hidden = !best;
    if (best) this.text('best', format(best));
  }

  update(world) {
    this.text('score', format(world.score));
    this.text('distance', format(world.distance));
    this.text('multiplier', String(world.tails));

    const light = Math.round((world.light / PLAY.lightMax) * 200) / 200;
    if (this.cache.light !== light) {
      this.cache.light = light;
      $('moon-lit').setAttribute('d', moonPath(light));
      this.life.classList.toggle('low', light < 0.26);
    }

    const progress = Math.round(world.tailProgress * 40) / 40;
    const key = `${world.tails}:${progress}`;
    if (this.cache.fan !== key) {
      this.cache.fan = key;
      this.fan.forEach(({ group, rect }, i) => {
        const on = i < world.tails;
        const next = i === world.tails;
        group.classList.toggle('on', on);
        group.classList.toggle('next', next);
        const height = on ? 68 : next ? 66 * progress : 0;
        rect.setAttribute('y', String(74 - height));
        rect.setAttribute('height', String(height));
      });
    }
  }

  replay(element, className) {
    element.className = className;
    void element.offsetWidth; // 같은 애니메이션을 처음부터 다시 튼다
    element.classList.add('show');
  }

  tailGained(count) {
    const el = $('notice');
    el.innerHTML = count === 9 ? '구미호<small>아홉 꼬리를 모두 되찾았습니다. 점수 ×9</small>' : `${ORDINAL[count]} 번째 꼬리<small>점수 ×${count}</small>`;
    this.replay(el, 'notice');
  }

  tailLost(count) {
    const el = $('notice');
    el.innerHTML = `꼬리 하나를 잃었습니다<small>점수 ×${count}</small>`;
    this.replay(el, 'notice lost');
  }

  place(name) {
    const el = $('place');
    el.textContent = name;
    this.replay(el, 'place');
  }

  hint(name, device) {
    const key = name && `${name}:${device}`;
    if (this.cache.hint === key) return;
    this.cache.hint = key;
    const el = $('hint');
    const h = HINTS[name];
    el.hidden = !h;
    if (!h) return;
    const keys = device === 'keyboard' ? `<span class="caps">${h.keys.map((k) => `<kbd>${k}</kbd>`).join('')}</span>` : '';
    el.innerHTML = `<svg class="glyph ${name}" aria-hidden="true"><use href="#g-${name}"/></svg>${keys}<span>${h[device] ?? h.text}</span>`;
  }

  clear() {
    this.hint(null);
    for (const id of ['notice', 'place']) $(id).classList.remove('show');
  }
}
