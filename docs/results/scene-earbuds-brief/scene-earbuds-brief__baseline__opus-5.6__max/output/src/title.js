// 화면 글자. 빛이 왼쪽에서 오른쪽으로 지나가면 나타나고, 뒤따라 어두워지며 사라진다.
import { clamp01, mix, ramp } from './curve.js';

const NS = 'http://www.w3.org/2000/svg';
const make = (tag, attrs, parent) => {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent?.append(el);
  return el;
};

// 등장 시작·끝, 퇴장 시작·끝(초), 글자가 놓인 가로 범위
const CUES = {
  line1: { in: [0.7, 1.9], out: [3.15, 3.75], x: [148, 760] },
  line2: { in: [9.0, 10.1], out: [11.3, 11.85], x: [640, 1280] },
  name: { in: [15.0, 16.3], out: [19.25, 19.85], x: [142, 760] },
  tag: { in: [16.7, 17.6], out: [19.2, 19.75], x: [149, 480] },
};
const SOFT = 150; // 빛 가장자리의 번짐

/** 이름을 채우는 물결선 */
function wavePath(x0, x1, y0, y1, pitch) {
  let d = '';
  for (let y = y0; y < y1; y += pitch)
    for (let x = x0; x <= x1; x += 12) {
      const k = x - x0;
      const yy = y + 7 * Math.sin(k * 0.0165 + 0.9 + y * 0.004) + 2.4 * Math.sin(k * 0.041 + y * 0.02);
      d += `${x === x0 ? 'M' : 'L'}${x} ${yy.toFixed(1)}`;
    }
  return d;
}

export function createTitle(svg) {
  const defs = make('defs', {}, svg);

  const lines = Object.entries(CUES).map(([id, cue]) => {
    const from = cue.x[0] - SOFT * 2;
    const to = cue.x[1] + SOFT * 2;
    const g = make('linearGradient', { id: `sweep-${id}`, gradientUnits: 'userSpaceOnUse', x1: from, x2: to, y1: 0, y2: 0 }, defs);
    const stops = ['#000', '#fff', '#fff', '#000'].map((c) => make('stop', { 'stop-color': c }, g));
    const m = make('mask', { id: `light-${id}`, maskUnits: 'userSpaceOnUse', x: from, y: 0, width: to - from, height: 1080 }, defs);
    make('rect', { x: from, y: 0, width: to - from, height: 1080, fill: `url(#sweep-${id})` }, m);
    const el = svg.querySelector(`#${id}`);
    return { ...cue, el, stops, mask: `url(#light-${id})`, span: to - from, on: null, lit: null };
  });

  const grain = make('mask', { id: 'grain', maskUnits: 'userSpaceOnUse', x: 120, y: 300, width: 760, height: 230 }, defs);
  const waves = make('path', { d: wavePath(120, 880, 290, 530, 6), fill: 'none', stroke: '#fff' }, grain);
  const title = svg.querySelector('#name text');

  return (t) => {
    for (const c of lines) {
      const on = t >= c.in[0] && t < c.out[1];
      if (on !== c.on) c.el.classList.toggle('on', (c.on = on));
      if (!on) continue;
      // 다 켜진 동안에는 마스크를 떼어 글자를 가장 또렷하게 보여 준다
      const lit = t >= c.in[1] && t <= c.out[0];
      if (lit !== c.lit) {
        c.lit = lit;
        if (lit) c.el.removeAttribute('mask');
        else c.el.setAttribute('mask', c.mask);
      }
      if (lit) continue;
      const head = clamp01((t - c.in[0]) / (c.in[1] - c.in[0])) ** 0.85;
      const tail = ramp(t, ...c.out);
      const w = SOFT / c.span;
      const edge = (k) => mix(0, 1 - w, k);
      const at = [edge(tail), edge(tail) + w, edge(head), edge(head) + w];
      if (tail <= 0) at[0] = at[1] = 0;
      if (head >= 1) at[2] = at[3] = 1;
      c.stops.forEach((s, i) => s.setAttribute('offset', clamp01(at[i]).toFixed(4)));
    }
    // 가는 결이 먼저 지나가고, 굵어지며 이름이 된다
    const k = ramp(t, 15.4, 17.0);
    if (k < 1) {
      waves.setAttribute('stroke-width', mix(0.9, 7.4, k).toFixed(2));
      title.setAttribute('mask', 'url(#grain)');
    } else title.removeAttribute('mask');
  };
}

/** 글꼴 준비. 실패해도 장면은 재생한다. */
export const fontsReady = () =>
  document.fonts.load('220 150px "Hahmlet Film"', '결 버즈 2 이 다른 소리에도 있 두 귀 흐르는 하나의').catch(() => {});
