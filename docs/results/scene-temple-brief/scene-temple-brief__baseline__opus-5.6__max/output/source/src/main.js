// 재생기: 화면비, 시계(20초 반복), 기기 성능에 맞춘 품질 조절.
import { LinearSRGBColorSpace, WebGLRenderer } from 'three';
import { unpackGi } from './gi.js';
import { unpackSculpt } from './load.js';
import { smooth } from './math.js';
import { FX } from './pipeline.js';
import { Show } from './show.js';
import { DURATION } from './timeline.js';

const stage = document.getElementById('stage'),
  canvas = document.getElementById('view'),
  note = document.getElementById('note');
/** sessionStorage 가 막힌 환경(격리된 프레임 등)에서도 재생은 되도록 감싼다 */
const memo = (v) => {
  try {
    if (v === undefined) return Number(sessionStorage.getItem('temple-lost') || 0);
    if (v) sessionStorage.setItem('temple-lost', v);
    else sessionStorage.removeItem('temple-lost');
  } catch {
    /* 기억하지 못해도 괜찮다 */
  }
  return 0;
};
const say = (text) => {
  note.textContent = text;
  note.classList.toggle('on', !!text);
};

// 품질 사다리. 시작할 때 실제로 그려 보고 고른다. dof 는 흐림 표본 간격(클수록 거칠다, 0은 끔).
const LADDER = [
  { scale: 1.0, msaa: 4, steps: 28, reflect: 0.5, ao: true, dof: 1.32 },
  { scale: 0.85, msaa: 4, steps: 24, reflect: 0.4, ao: true, dof: 1.5 },
  { scale: 0.75, msaa: 2, steps: 20, reflect: 0.35, ao: true, dof: 1.8 },
  { scale: 0.66, msaa: 2, steps: 18, reflect: 0.3, ao: true, dof: 2.1 },
  { scale: 0.55, msaa: 2, steps: 14, reflect: 0.25, ao: true, dof: 2.6 },
  { scale: 0.44, msaa: 0, steps: 11, reflect: 0.2, ao: false, dof: 3.2 },
  { scale: 0.33, msaa: 0, steps: 8, reflect: 0.15, ao: false, dof: 0 },
  { scale: 0.22, msaa: 0, steps: 6, reflect: 0, ao: false, dof: 0 },
];
const FULL = { motes: 1100, torchTile: 1024, torchCube: 512, beamMap: 2048, sunMap: 4096, tex: 1 };
const LITE = { motes: 300, torchTile: 256, torchCube: 128, beamMap: 512, sunMap: 1024, tex: 0.5 };
const MAX_PIXELS = 2560 * 1440;

async function main() {
  let renderer,
    dead = false;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return say('이 브라우저에서는 WebGL 2를 쓸 수 없어 장면을 재생할 수 없습니다. 하드웨어 가속을 켜거나 최신 브라우저로 열어 주세요.');
  }
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.debug.checkShaderErrors = false;
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info'),
    gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const software = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(gpu);
  // 그래픽 장치가 끊기면 다시 불러오되, 되풀이되면 가벼운 설정으로 낮추고 그래도 안 되면 멈춘다
  const lost = memo(),
    lite = software || lost > 0;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    if (lost >= 2) {
      memo(0);
      say('그래픽 장치가 응답하지 않아 재생을 멈췄습니다. 새로고침하면 다시 시도합니다.');
    }
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (lost < 2) {
      memo(lost + 1);
      location.reload();
    }
  });
  const slow = setTimeout(() => say('불러오는 중'), 900);

  const load = async (name) => {
    const r = await fetch(new URL(name, import.meta.url));
    if (!r.ok) throw new Error(name);
    return r.arrayBuffer();
  };
  const assets = Promise.all([load('sculpt.bin'), load('gi.bin')]).then(async ([a, b]) => ({
    sculpt: await unpackSculpt(a),
    gi: unpackGi(b),
  }));
  assets.catch(() => {});
  let level = software ? LADDER.length - 2 : lost ? 3 : 0;
  const show = await Show.create(renderer, { ...(lite ? LITE : FULL), ...LADDER[level] }, assets);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) show.calm = 0.3;

  // ---- 크기: 화면비 16:9 는 CSS 가 지키고, 여기서는 픽셀 수만 맞춘다
  let dirty = true,
    every = 1,
    tick = 0; // every: 화면 갱신 몇 번마다 한 장을 그릴지
  const fit = () => {
    dirty = false;
    const d = Math.min(devicePixelRatio || 1, 2);
    let w = Math.max(160, stage.clientWidth * d),
      h = (w * 9) / 16;
    const k = Math.min(1, Math.sqrt(MAX_PIXELS / (w * h)));
    w = Math.round(w * k);
    h = Math.round((w * 9) / 16);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    show.pipe.size(w * LADDER[level].scale, h * LADDER[level].scale, LADDER[level]);
  };
  let timer = 0;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      dirty = true;
    }, 80);
  }).observe(stage);

  // ---- 예열 겸 측정: 무거운 순간들을 미리 그려 셰이더·버퍼를 올리고, 걸린 시간으로 품질을 고른다
  const px = new Uint8Array(4),
    cost = (t) => {
      show.set(t);
      const a = performance.now();
      show.draw();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return performance.now() - a;
    };
  FX.fade.value = 1;
  fit();
  for (const t of software ? [3, 17] : [3, 5, 9, 13.4, 17]) cost(t);
  if (software) {
    if (Math.max(cost(1), cost(16.5)) > 230) {
      level = LADDER.length - 1;
      fit();
    }
  } else {
    // 초당 60장이 되는 단계를 먼저 찾고(0.66배까지), 안 되면 해상도를 지키며 초당 30장을 택한다
    const ms = [],
      test = (k) => {
        level = k;
        fit();
        cost(3);
        return (ms[k] = Math.max(...[1, 10.5, 16.5].map((t) => Math.min(cost(t), cost(t)))));
      };
    if (!lost && test(0) > 15) {
      let pick = -1;
      for (let k = ms[0] > 32 ? 3 : 1; k <= 3; k++)
        if (test(k) <= 15) {
          pick = k;
          break;
        }
      for (let k = 1; pick < 0 && k < LADDER.length; k++) if ((ms[k] ?? test(k)) <= 29) pick = k;
      level = pick < 0 ? LADDER.length - 1 : pick;
      fit();
      every = ms[level] > 15 ? 2 : 1;
    }
  }

  clearTimeout(slow);
  say('');

  // ---- 시계: 탭이 가려진 동안은 멈춰, 돌아오면 그 자리에서 이어진다
  let start = -1,
    hidden = document.hidden ? performance.now() : 0,
    loop = 0,
    last = 0,
    sum = 0,
    n = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hidden = performance.now();
    else if (hidden) {
      if (start >= 0) start += performance.now() - hidden;
      last = performance.now();
      hidden = 0;
      sum = n = 0;
    }
  });
  const frame = (now) => {
    if (dead) return;
    requestAnimationFrame(frame);
    if (every > 1 && ++tick % every) return;
    if (start < 0) start = last = now;
    now = Math.max(now, start);
    if (dirty) fit();
    const at = (now - start) / 1000,
      k = Math.floor(at / DURATION),
      t = at - k * DURATION;
    if (k !== loop) {
      show.pipe.capture();
      loop = k;
    } // 마지막 화면을 다음 바퀴 첫머리에 겹친다
    FX.fade.value = loop ? 0 : 1 - smooth(0, 0.7, t);
    FX.ghost.value = loop ? 1 - smooth(0.05, 1.15, t) : 0;
    show.set(t);
    show.draw();
    const dt = now - last;
    last = now;
    if (dt < 400) {
      sum += dt;
      n++;
    } // 계속 밀리면 한 칸씩 내린다
    if (n >= 40) {
      if (!software && sum / n > (every > 1 ? 44 : 23) && level < LADDER.length - 1) {
        level++;
        dirty = true;
      }
      sum = n = 0;
    }
  };
  requestAnimationFrame(frame);
}

main().catch((e) => {
  console.error(e);
  say('장면을 불러오지 못했습니다. 이 폴더를 정적 웹 서버로 열었는지 확인해 주세요.');
});
