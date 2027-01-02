// Page glue: load, pick a picture size this machine can hold, play, loop every 20 seconds.
import { Film } from './film.js';
import { DUR, shotAt } from './shots.js';

const Q = new URLSearchParams(location.search); // ?tier=high|mid|soft  ?w=1280 (internal width)  ?still=1 (tools)
const stage = document.getElementById('stage'), canvas = document.getElementById('c'), msg = document.getElementById('msg');
const show = () => { if (window.__film.renderer.getContext().isContextLost()) return; canvas.classList.add('on'); msg.classList.add('off'); window.__ready = true; };
const say = (t) => { msg.textContent = t; msg.classList.remove('off'); };

function outputSize(max = 2560) {
  const k = Math.min(window.devicePixelRatio || 1, 2), w = Math.min(max, Math.max(320, Math.round(stage.clientWidth * k)));
  return [w, Math.round((w * 9) / 16)];
}

async function boot() {
  const film = new Film(canvas, Q.get('tier'), Q.has('still'));
  await film.load();
  window.__film = film;
  const fixed = +Q.get('w') || 0;

  if (Q.has('still')) { film.output(fixed || 1280, Math.round(((fixed || 1280) * 9) / 16)); film.resize(fixed || 1280); film.frame(0); show(); return; }

  let [ow] = outputSize(); film.output(...outputSize());
  // ---- calibrate: cost is roughly a + b * pixels, so two sizes are enough ----
  let width = fixed || 1280, slow = false;
  if (!fixed) {
    film.resize(640); film.frame(1); film.frame(10.8); // touches every program before the clock starts
    if (film.tierName === 'soft') {
      film.resize(448); width = Math.max(384, Math.min(640, 448 * Math.sqrt(100 / film.time(12, 2))));
    } else {
      const w0 = 640, w1 = 1280, probe = (w) => { film.resize(w); return Math.max(film.time(2.5, 4), film.time(17, 4)); };
      let m0 = probe(w0), m1 = probe(w1);
      if (m1 > 44) { film.build('mid'); await film.compile(); film.resize(w0); film.frame(1); film.frame(10.8); m0 = probe(w0); m1 = probe(w1); }
      // the slope is kept plausible even when a hiccup spoils one of the two measurements
      const p0 = w0 * w0, p1 = w1 * w1, k = Math.max((m1 - m0) / (p1 - p0), (0.4 * m1) / p1), c = Math.max(0, m1 - k * p1);
      const fit = (ms) => Math.sqrt(Math.max(0, (ms - c) / k));
      width = fit(14.2);
      if (width < 880) { width = Math.min(1120, fit(27)); slow = true; } // cannot hold 60: go for a steady 30 at a better size
      width = Math.min(1920, ow, Math.max(640, width));
    }
  }
  film.resize(width);

  // ---- play ----
  let clock = +Q.get('t') || 0, last = performance.now(), shot = -1, sum = 0, n = 0, pending = false;
  new ResizeObserver(() => (pending = true)).observe(stage);
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = (now - last) / 1000; last = now;
    if (dt > 0 && dt < 1) { clock += dt; if (n++ > 2) sum += dt; } // a hidden tab pauses the film instead of skipping
    const T = clock % DUR, i = shotAt(T);
    if (i !== shot) { // size changes wait for a cut, where nobody can see them
      const avg = n > 20 ? (sum / (n - 3)) * 1000 : 0, goal = film.tierName === 'soft' ? 135 : slow ? 37 : 18.6;
      if (!fixed && avg > goal && film.w > (film.tierName === 'soft' ? 320 : 560)) film.resize(film.w * Math.max(0.78, Math.min(0.92, Math.sqrt(goal / avg))));
      shot = i; sum = 0; n = 0;
    }
    if (pending) { pending = false; film.output(...outputSize()); }
    film.frame(T);
  };
  film.frame(clock % DUR); show();
  requestAnimationFrame((t) => { last = t; requestAnimationFrame(loop); });
}

// Some browsers restart their GPU process when the first WebGL context appears, which kills that context.
// A throw-away canvas takes the hit: wait until a context survives a round trip to the GPU.
async function settle() {
  for (let i = 0; i < 40; i++) {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); await new Promise((r) => setTimeout(r, 0)); if (!gl.isContextLost()) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return true; } }
    await new Promise((r) => setTimeout(r, 60));
  }
  return false;
}

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); say('그래픽 장치를 다시 연결하는 중'); });
canvas.addEventListener('webglcontextrestored', () => location.reload());
settle().then((ok) => (ok ? boot() : say('이 장면을 보려면 WebGL2를 지원하는 브라우저가 필요합니다')))
  .catch((e) => { console.error(e); window.__error = String((e && e.stack) || e); say('장면을 불러오지 못했습니다'); });
