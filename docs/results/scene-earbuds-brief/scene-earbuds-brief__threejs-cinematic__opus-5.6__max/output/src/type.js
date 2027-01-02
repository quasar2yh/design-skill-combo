// On-screen words. Plain DOM text, so it stays sharp at any size; every style value is set from film(t).words.
import { COPY } from './copy.js';

export function makeType(stage) {
  const el = (cls, text, tag = 'p') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; stage.append(e); return e; };
  const line = el('line', COPY.line.join(' ')), title = el('title', COPY.name, 'h1'), tag = el('tag', COPY.tag);
  // light crosses the letters: a soft-edged mask whose front moves from left to right
  const set = (e, w, rise) => {
    const v = w.in * (1 - w.out); e.style.visibility = v > 0.002 ? 'visible' : 'hidden'; if (v <= 0.002) return;
    const m = -30 + 165 * w.in;
    e.style.opacity = (1 - w.out).toFixed(3);
    e.style.maskImage = e.style.webkitMaskImage = w.in >= 1 ? 'none' : `linear-gradient(100deg,#000 ${(m - 30).toFixed(1)}%,transparent ${m.toFixed(1)}%)`;
    e.style.transform = `translate3d(0,${((1 - w.in) * rise).toFixed(3)}em,0)`;
  };
  return (w) => { set(line, w.line, 0.12); set(title, w.title, 0.06); set(tag, w.tag, 0.25); };
}
