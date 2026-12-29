// 연출 확인용 단축키. 평소 화면에는 아무 글자도 나오지 않는다.
import { DURATION, SHOTS } from '../film/shots.js';

export function attachControls({ clock, now, note }) {
  let show = false, t = 0;
  const hold = (x) => { clock.held = ((x % DURATION) + DURATION) % DURATION; };
  const play = () => { clock.origin = performance.now() - clock.held * 1000; clock.held = null; };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { clock.held === null ? hold(t) : play(); }
    else if (k === 'arrowright' || k === 'arrowleft') hold(t + (k === 'arrowright' ? 1 : -1) / 24);
    else if (k >= '1' && k <= '5') { const s = SHOTS[+k - 1].start; if (clock.held !== null) hold(s); else clock.origin = performance.now() - s * 1000; }
    else if (k === 't') { show = !show; note.hidden = !show; }
    else if (k === 'f') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
    else return;
    e.preventDefault();
  });
  return { update(x, s, gov) { t = x; if (show) note.textContent = `${x.toFixed(2).padStart(5, '0')}초   숏 ${s.id} ${s.name}   ${s.lens}mm  f/${s.fstop}   ${gov.now}p${gov.fps ? `  ${Math.round(gov.fps)}fps` : ''}`; } };
}
