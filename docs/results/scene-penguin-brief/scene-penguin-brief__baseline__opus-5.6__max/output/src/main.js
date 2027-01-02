// 시작점: 렌더러를 켜고, 20초 장면을 끝없이 되풀이한다.
import * as THREE from 'three';
import { DURATION, T } from './acting.js';
import { createDirector } from './director.js';

const canvas = document.getElementById('scene');
const frame = canvas.parentElement;

// 미리 그려 둔 것이 GPU 에서 정말 끝날 때까지 기다린다. 먼저 출발하면 첫 반 초가 건너뛰어진다
function settled(gl) {
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const limit = performance.now() + 4000;
  return new Promise((ok) => {
    (function check() {
      const waiting = fence && !gl.isContextLost() && gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED;
      if (waiting && performance.now() < limit) setTimeout(check, 16);
      else ok();
    })();
  });
}

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.debug.checkShaderErrors = false; // 오류 확인은 개발 때만 필요하다. 끄면 첫 화면이 빨리 뜬다

  const scene = new THREE.Scene();
  const director = createDirector(scene);

  let current = 0;
  const draw = (t) => {
    current = t;
    director.update(t);
    renderer.render(scene, director.camera);
  };

  // 화면 크기에 맞춰 선명하게. quality 는 느린 기기에서만 1 아래로 내려간다
  let quality = 1;
  const density = () => Math.min(window.devicePixelRatio || 1, 2) * quality;
  function resize() {
    const w = Math.max(1, frame.clientWidth), h = Math.max(1, frame.clientHeight);
    renderer.setPixelRatio(density());
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(director.size);
  }
  resize();

  // 셰이더를 한꺼번에 준비하고, 첫 장면을 화면에 먼저 띄운다
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile');
  await renderer[parallel ? 'compileAsync' : 'compile'](scene, director.camera);
  draw(0);
  await new Promise((ok) => setTimeout(ok, 30));

  // 새로운 것이 나오는 순간을 한 번씩 미리 그려 둔다. 재생 중 멈칫거림을 막는다. 마지막은 다시 첫 장면이다
  for (const t of [1, T.notice + 0.1, T.glam + 0.5, T.joy + 0.5, T.wiggle + 0.5, T.leap + 0.4, T.flop + 0.2, T.rim + 0.3, T.phew + 0.3, T.tap + 0.1, T.splash + 0.2, T.rocket - 0.1, T.rocket + 0.2, T.pile + 0.3, T.shake + 0.1, 0]) draw(t);
  await settled(renderer.getContext());

  // 크기를 바꾸면 화면이 지워지므로 곧바로 다시 그린다
  new ResizeObserver(() => {
    resize();
    draw(current);
  }).observe(frame);

  // 버거운 기기에서는 해상도를 한 단계씩 낮춰 본다. 뚜렷이 빨라지지 않으면(30Hz 화면, 절전 모드, GPU 없음) 되돌리고,
  // 만화 선이 뭉개지지 않게 화면 픽셀의 0.8배 아래로는 내리지 않는다
  const pace = { frames: -30, total: 0, before: 0, lowered: false, done: false }; // 음수: 막 시작했거나 크기를 바꾼 직후는 세지 않는다
  function keepUp(gap) {
    if (pace.done || gap > 250 || ++pace.frames <= 0) return;
    pace.total += gap;
    if (pace.frames < 45) return;
    const mean = pace.total / pace.frames;
    pace.frames = -5;
    pace.total = 0;
    if (pace.lowered && mean > pace.before * 0.85) {
      quality /= 0.8;
      pace.done = true;
      resize();
    } else if (mean > 24 && density() > 0.99) {
      pace.before = mean;
      pace.lowered = true;
      quality *= 0.8;
      resize();
    } else {
      pace.lowered = false;
    }
  }

  let origin = null, held = null, last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (held !== null) return;
    origin ??= now;
    keepUp(now - last);
    last = now;
    draw(((now - origin) / 1000) % DURATION);
  }
  requestAnimationFrame(tick);

  // 검토용: 콘솔에서 penguinScene.seek(13.4) 로 한 순간을 멈춰 보고, play() 로 이어 본다
  window.penguinScene = {
    duration: DURATION,
    get time() {
      return current;
    },
    seek(t) {
      held = ((t % DURATION) + DURATION) % DURATION;
      draw(held);
    },
    play() {
      if (held === null) return;
      origin = performance.now() - held * 1000;
      held = null;
    },
    renderer,
    director,
  };
}

start().catch((error) => {
  console.error(error);
  frame.classList.add('failed');
});
