import { DURATION, SHOTS, CUES, DOOR_TORCH, HALL_CUES, MURAL_CUES } from './timeline.js';

/* 촬영 정보(H 키). 콘티의 시간, 렌즈, 초점과 돌문의 화면 높이를 실제 값으로 보여 준다 */
const m = x => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2);
export class Hud {
  constructor(stage, player) {
    this.p = player; this.on = false; this.n = 0;
    const el = this.el = document.createElement('div'); el.id = 'hud'; el.hidden = true;
    const cues = [...CUES.map(c => c.at), ...DOOR_TORCH, ...HALL_CUES, ...MURAL_CUES].filter(t => t < DURATION);
    el.innerHTML = `<div class="door" hidden><i></i><i></i></div>
      <dl><dt>시각</dt><dd data-k="time"></dd><dt>구간</dt><dd data-k="shot"></dd><dt>렌즈</dt><dd data-k="lens"></dd><dt>초점</dt><dd data-k="focus"></dd><dt>카메라</dt><dd data-k="pos"></dd><dt>돌문</dt><dd data-k="door"></dd><dt>재생</dt><dd data-k="fps"></dd></dl>
      <div class="line">${SHOTS.map(s => `<span>${s.name}</span>`).join('')}${cues.map(t => `<b style="left:${t / DURATION * 100}%"></b>`).join('')}<u></u></div>`;
    stage.append(el); this.v = {}; el.querySelectorAll('[data-k]').forEach(d => { this.v[d.dataset.k] = d; }); this.head = el.querySelector('u'); this.door = el.querySelector('.door'); this.edges = this.door.children;
  }
  toggle(v = !this.on) { this.on = v; this.el.hidden = !v; this.p.still = true; }
  update(s, p) {
    if (!this.on) return; const v = this.v;
    this.head.style.transform = `translateX(${s.t / DURATION * this.el.clientWidth}px)`;
    // 돌문의 위아래 모서리를 화면에 투영한다
    const seen = s.t > 6 && s.t < 12.9, k = 1 / (Math.tan(s.fov * Math.PI / 360) * 9 / 16 * s.doorDist), top = 0.5 - (2.5 - s.p[1]) * k / 2, bot = 0.5 + s.p[1] * k / 2;
    this.door.hidden = !seen; if (seen) { this.edges[0].style.top = top * 100 + '%'; this.edges[1].style.top = bot * 100 + '%'; }
    if (p.playing && this.n++ % 4) return;
    const put = (k2, x) => { if (v[k2].textContent !== x) v[k2].textContent = x; };
    put('time', `${s.t.toFixed(2)}초 / ${DURATION}초`); put('shot', `${s.shot.name}, ${s.shot.tech}`);
    put('lens', `${s.mm.toFixed(0)}mm, 수평 시야각 ${s.fov.toFixed(1)}°, f/${s.focus.N.toFixed(1)}`); put('focus', `${s.focus.dist.toFixed(2)}m`);
    put('pos', `좌우 ${m(s.p[0])}  높이 ${m(s.p[1])}  깊이 ${m(s.p[2])}m`); put('door', seen ? `화면 높이의 ${((bot - top) * 100).toFixed(1)}%, 거리 ${s.doorDist.toFixed(2)}m` : '화면 밖');
    const [w, h] = p.dims(p.zoneOf(s.t)); put('fps', p.playing ? `${p.fps.toFixed(0)}fps, ${w}×${h}` : `멈춤, ${w}×${h}`);
  }
}
