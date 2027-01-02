// 결 버즈 2 — 20초 광고 장면: 준비, 해상도 맞춤, 재생
import { LinearSRGBColorSpace, Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { createBackdrop, createFloor, createRig } from './studio.js';
import { createProduct } from './product.js';
import { createPipeline } from './post.js';
import { createFilm, DURATION, CUT } from './film.js';
import { createTitle, fontsReady } from './title.js';
import { clamp } from './curve.js';
import './style.css';

const stage = document.getElementById('stage');
const canvas = document.getElementById('film');

/* 기기에 따른 화질. budget = 한 프레임에 쓸 시간(ms), pixels = 그릴 화소 수의 범위, batch = 시간을 잴 때 한 번에 그릴 장수 */
const GPU = { taps: 40, samples: 4, mirror: { samples: 4, scale: 0.5 }, mirrorEvery: 1, budget: 13, pixels: [0.4e6, 4.7e6], probe: 0.52e6, batch: 4 };
// 그래픽 가속이 없어 CPU로 그리는 환경
const CPU = { taps: 14, samples: 0, mirror: { samples: 0, scale: 0.34 }, mirrorEvery: 3, budget: 70, pixels: [0.12e6, 0.92e6], probe: 0.13e6, batch: 1 };

function createRenderer() {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.autoClear = false;
  renderer.outputColorSpace = LinearSRGBColorSpace; // 화면 색으로 바꾸는 일은 후처리 마지막 단계가 맡는다
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return { renderer, gl, quality: /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name) ? CPU : GPU };
}

/** 셰이더를 한꺼번에 준비한다 */
function prepare(renderer, objects, camera) {
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile');
  return Promise.all(objects.map((o) => (parallel ? renderer.compileAsync(o, camera) : renderer.compile(o, camera))));
}

async function start() {
  const { renderer, gl, quality } = createRenderer();
  await fontsReady(); // 케이스에 새긴 이름도 같은 글꼴로 그린다
  const rig = createRig();
  const product = await createProduct(rig.uniforms);
  const floor = createFloor(rig.uniforms, product.uBall, quality.mirror);
  const backdrop = createBackdrop(rig.uniforms);
  const scene = new Scene();
  scene.add(backdrop.mesh, floor.mesh, product.box, product.right.group, product.left.group);
  const camera = new PerspectiveCamera(20, 16 / 9, 2, 4000);
  const post = createPipeline(renderer, quality);
  const film = createFilm({ rig, product, floor, camera });
  const title = createTitle(document.getElementById('copy'));
  await prepare(renderer, [scene, ...post.materials.map((m) => new Mesh(floor.mesh.geometry, m))], camera);

  function draw(t, mirror = true) {
    film.seek(t);
    title(t);
    rig.uniforms.uPixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / canvas.height;
    post.grade.uTime.value = t;
    post.grade.uExposure.value = film.look.exposure;
    post.grade.uBloom.value = film.look.bloom;
    post.grade.uVignette.value = film.look.vignette;
    if (mirror) floor.renderMirror(renderer, scene, camera);
    post.render(scene, camera, film.lens);
  }

  /* ── 해상도 ── */
  let pixels = quality.probe; // 이 기기가 제시간에 그릴 수 있는 화소 수

  const screen = () => {
    const w = Math.max(stage.clientWidth * devicePixelRatio, 320);
    return { w, area: (w * w * 9) / 16 };
  };
  function resize(limit = pixels) {
    const { w, area } = screen();
    const width = Math.round(w * Math.min(1, Math.sqrt(limit / area)));
    const height = Math.round((width * 9) / 16);
    if (width === canvas.width && height === canvas.height) return;
    renderer.setSize(width, height, false);
    post.setSize(width, height);
    floor.setSize(width, height);
  }

  /** 맡긴 그림이 다 그려질 때까지 기다린다 */
  const channel = new MessageChannel();
  async function drawn() {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    while (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED)
      await new Promise((next) => {
        channel.port1.onmessage = next;
        channel.port2.postMessage(0);
      });
    gl.deleteSync(sync);
  }
  /** 가장 무거운 순간을 그려 보고 한 장에 걸린 시간을 잰다 */
  async function cost(area) {
    resize(area);
    let ms = Infinity;
    for (let i = 0; i < 2; i++) {
      const from = performance.now();
      for (let k = 0; k < quality.batch; k++) draw(14.2);
      await drawn();
      ms = Math.min(ms, (performance.now() - from) / quality.batch);
    }
    return { px: canvas.width * canvas.height, ms };
  }
  /** 크기를 달리해 재면서, 정해 둔 시간 안에 그릴 수 있는 화소 수를 찾는다 */
  async function fit() {
    const { budget, probe, pixels: [min, max] } = quality;
    const top = Math.min(max, screen().area);
    const a = await cost(probe);
    const b = await cost(clamp((a.px * budget) / a.ms, a.px * 1.5, Math.max(top, a.px * 1.5)));
    const slope = Math.max((b.ms - a.ms) / Math.max(b.px - a.px, 1), (0.5 * b.ms) / b.px);
    pixels = clamp(b.px + (budget - b.ms) / slope, min, max);
    if (Math.min(pixels, top) > b.px * 1.15) {
      const c = await cost(pixels);
      if (c.ms > budget * 1.1) pixels = clamp((c.px * budget) / c.ms, min, max);
    }
    resize();
  }

  /* ── 한 장면만 보기: 주소 뒤에 ?t=초 ── */
  const still = new URLSearchParams(location.search).get('t');
  if (still !== null) {
    const show = () => {
      resize(Infinity);
      draw(clamp(parseFloat(still) || 0, 0, DURATION - 0.001));
    };
    show();
    stage.classList.add('ready');
    addEventListener('resize', show);
    window.gyeol = { draw, duration: DURATION };
    return;
  }

  /* ── 재생 ── */
  let begin = 0;
  let last = 0;
  let before = 0;
  let frames = 0;
  let slow = 0;
  let settled = false;
  let resized = 0;
  addEventListener('resize', () => (resized = performance.now()));

  function tick() {
    const now = performance.now();
    begin ||= now;
    const t = ((now - begin) / 1000) % DURATION;
    frames++;
    if (last && now - last > quality.budget * 1.9) slow++;
    last = now;

    // 해상도는 화면이 어두워지는 두 순간(장면 전환, 처음으로 돌아갈 때)에만 바꾼다
    if (t < before || (before < CUT && t >= CUT)) {
      const stutter = !settled && frames > 20 && slow > frames * 0.06;
      frames = slow = 0;
      if (stutter) {
        before = t;
        refit();
        return;
      }
    }
    before = t;
    if (resized && now - resized > 150) {
      resized = 0;
      resize();
    }
    draw(t, frames % quality.mirrorEvery === 0);
  }
  async function refit() {
    renderer.setAnimationLoop(null);
    stage.classList.remove('ready');
    const was = pixels;
    await fit();
    settled = Math.abs(pixels / was - 1) < 0.1; // 더 줄여도 나아지지 않으면 그대로 둔다
    stage.classList.add('ready');
    last = 0;
    renderer.setAnimationLoop(tick);
  }

  // 재생 중에 멈칫하지 않도록 모든 재질을 한 번씩 그려 둔다
  resize();
  for (const t of [2, 6, 14, 17]) draw(t);
  await drawn();
  await fit();
  draw(0);
  stage.classList.add('ready');
  renderer.setAnimationLoop(tick);
}

// 그래픽 장치가 초기화되면 처음부터 다시 준비한다
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => location.reload());

start().catch((e) => {
  console.error(e);
  stage.removeAttribute('role'); // 안내문을 화면 낭독기가 읽을 수 있게 한다
  stage.removeAttribute('aria-label');
  stage.classList.add('unsupported');
});
