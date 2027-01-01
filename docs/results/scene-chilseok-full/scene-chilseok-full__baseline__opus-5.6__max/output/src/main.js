import { Stage } from './ink/stage.js';
import { Director } from './director.js';
import { LOOP, SHOTS, shotAt } from './timeline.js';

const canvas = document.getElementById('stage'), note = document.getElementById('note'), slate = document.getElementById('slate');
const tell = (text) => { note.textContent = text; note.style.display = 'grid'; canvas.style.display = 'none'; };

async function start() {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return tell('이 장면은 WebGL 2가 켜진 브라우저에서 볼 수 있습니다. 최신 크롬, 엣지, 파이어폭스, 사파리로 열어 주세요.');
  const stage = new Stage(canvas, gl), director = new Director(stage);
  await director.compile();

  // ── 화면 크기와 화질 ──
  // 화면은 늘 16:9. 프레임이 밀리면 그림을 그리는 내부 해상도만 낮추고, 종이결은 화면 해상도로 남긴다
  const LEVELS = [[1, 4], [0.86, 4], [0.74, 2], [0.62, 0], [0.5, 0], [0.38, 0]];
  let level = 0, zero = 0, held = null, last = 0, hidden = 0;
  function resize() {
    const w = Math.min(innerWidth, innerHeight * 16 / 9), h = w * 9 / 16, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    const oh = Math.max(180, Math.min(1440, Math.round(h * dpr))), ih = Math.max(160, Math.round(Math.min(oh, 1080) * LEVELS[level][0]));
    stage.samples = LEVELS[level][1];
    stage.setSize(Math.round(oh * 16 / 9), oh, Math.round(ih * 16 / 9), ih);
  }
  let sizing = 0;
  addEventListener('resize', () => { cancelAnimationFrame(sizing); sizing = requestAnimationFrame(() => { resize(); if (held !== null) director.render(held); }); });
  resize();
  director.warm();

  // ── 시계 ── 프레임 수가 아니라 실제 시간으로 흐르므로 어떤 컴퓨터에서도 숏이 제시각에 바뀐다
  const clock = () => held ?? (((performance.now() - zero) / 1000) % LOOP + LOOP) % LOOP;
  const play = (t = 0) => { held = null; zero = performance.now() - t * 1000; };
  const seek = (t) => { held = ((t % LOOP) + LOOP) % LOOP; director.render(held); };
  document.addEventListener('visibilitychange', () => { // 다른 탭에 가 있는 동안은 멈췄다가 이어서 재생
    if (document.hidden) hidden = performance.now(); else if (hidden) { zero += performance.now() - hidden; hidden = 0; last = 0; }
  });

  // ── 자동 화질 ── 프레임 간격을 재서 화면 주사율(보통 60Hz)에 모자라면 한 단계 낮추고, 여유가 있으면 다시 올려 본다.
  // 크기가 바뀌는 순간이 보이지 않도록 되도록 컷에서 바꾼다
  const LAST = LEVELS.length - 1, gaps = [];
  let goal = 18.9, wait = 20, slow = 0, calm = 0, best = 0, next = null, locked = false;
  const turn = (n) => { level = n; next = null; wait = 14; slow = calm = 0; gaps.length = 0; resize(); };
  function watch(dt, cut) {
    if (locked || dt > 1500) return;
    if (next !== null && cut) return turn(next);
    if (wait > 0) { wait--; return; }
    slow = dt > 110 ? slow + 1 : 0;
    if (slow > 3) { slow = 0; if (level < LAST) turn(LAST); return; } // 그래픽 가속이 없는 환경
    if (dt > 250 || gaps.push(dt) < 40) return;
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length; gaps.length = 0;
    if (mean > goal) {
      calm = 0;
      if (level < LAST && next === null) { best = Math.max(best, level + 1); if (mean > goal * 1.5) turn(level + 1); else next = level + 1; }
    } else if (mean < goal * 0.94 && level > best && next === null && ++calm > 1) next = Math.max(best, level - 2);
  }

  let prev = 0, shown = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (held !== null) { last = 0; return; }
    if (last && now - last > 1500) zero += now - last - 16; // 절전 등으로 오래 멈췄다면 그만큼 시계를 늦춘다
    const t = clock(), shot = shotAt(t).id;
    watch(last ? now - last : 16, shot !== prev);
    prev = shot; last = now;
    director.render(t);
    if (!slate.hidden && now - shown > 90) { shown = now; write(t); }
  }
  // 첫 장면을 걸어 둔 채 화면 주사율을 재고(약 0.1초) 시작한다
  director.render(0);
  const beat = []; requestAnimationFrame(function tick(now) {
    if (beat.push(now) < 9) return requestAnimationFrame(tick);
    goal = Math.max(goal, 1.13 * Math.min(...beat.slice(1).map((t, i) => t - beat[i])));
    if (held === null) play(0);
    requestAnimationFrame(frame);
  });

  // ── 검토용 단축키 ── 1–6: 숏으로, 스페이스: 멈춤, ←/→: 0.1초, I: 숏 정보
  const write = (t) => { const s = shotAt(t); slate.textContent = `숏 ${s.id}  ${t.toFixed(2)}초 / ${LOOP}초  ${s.lens}mm  ${s.size}  ${s.move}`; };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = clock(), go = (x) => { if (held === null) { zero = performance.now() - x * 1000; } else seek(x); write(x); };
    if (e.code === 'Space') { e.preventDefault(); if (held === null) seek(t); else play(t); write(t); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (held === null) held = t; seek(held + (e.key === 'ArrowRight' ? 0.1 : -0.1)); write(held); }
    else if (e.key >= '1' && e.key <= '6') go(SHOTS[e.key - 1].from);
    else if (e.code === 'KeyI') { slate.hidden = !slate.hidden; write(t); }
  });

  window.chilseok = { stage, director, seek, play, get time() { return clock(); }, get quality() { return level; }, set quality(q) { locked = true; level = q; resize(); }, ready: true };
}

canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => location.reload());
start().catch((e) => { console.error(e); tell('장면을 여는 중에 문제가 생겼습니다. 새로 고침해도 같다면 브라우저의 하드웨어 가속 설정을 확인해 주세요.'); });
