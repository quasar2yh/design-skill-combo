// 재생기: 준비 → 바로 자동 재생 → 20초마다 반복. 화면이 그려지는 시각은 벽시계(rAF 타임스탬프)를 따른다.
import * as THREE from 'three';
import dragonBin from './assets/dragon.bin';
import rockBin from './assets/rock.bin';
import { createStage } from './film/stage.js';
import { Director } from './film/director.js';
import { Pipeline } from './post/pipeline.js';
import { DURATION, SHOTS, shotAt } from './film/shots.js';
import { Governor } from './player/governor.js';
import { attachControls } from './player/controls.js';

const $ = (id) => document.getElementById(id);
const pause = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
const paint = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

function fail(text) { $('note').textContent = text; $('cover').className = 'fail'; }
function progress(x) { $('line').style.transform = `scaleX(${x})`; }

// 그림자용 셰이더는 첫 프레임에서야 만들어져 화면이 멈춘다. 같은 조건의 재질을 잠깐 붙여 컴파일을 미리 걸어 둔다
const SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }, kept = [];
function shadowShaders(renderer, scene, cam) {
  const seen = new Set(), jobs = [];
  scene.traverse((o) => {
    if (!o.isMesh || !o.castShadow) return; const kind = `${o.type}${o.material.side}${o.customDepthMaterial ? 'x' : ''}`; if (seen.has(kind)) return; seen.add(kind);
    const m = o.material, d = o.customDepthMaterial || new THREE.MeshDepthMaterial(); d.side = SIDE[m.side]; o.material = d; jobs.push(renderer.compileAsync(o, cam, scene)); o.material = m; kept.push(d);
  });
  return jobs;
}

async function start() {
  const canvas = $('film'), params = new URLSearchParams(location.search);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, alpha: false, powerPreference: 'high-performance' }); }
  catch { fail('이 브라우저에서는 WebGL 2를 쓸 수 없어 장면을 재생하지 못합니다. 최신 Chrome, Edge, Firefox, Safari에서 하드웨어 가속을 켜고 열어 주세요.'); return; }
  renderer.debug.checkShaderErrors = params.get('dev') === 'log'; // 오류 기록을 읽는 데만 0.4초가 걸려 개발할 때만 켠다
  renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // 톤 매핑과 sRGB 변환은 마지막 패스에서 직접 한다
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('그래픽 장치 연결이 끊겨 다시 불러옵니다.'); });
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  const gov = new Governor(renderer), quality = gov.quality();
  let done = 0; const step = async () => { progress(0.08 + 0.12 * ++done); await paint(); };
  await paint();
  const stage = await createStage(renderer, { dragon: dragonBin, rock: rockBin }, quality, step);
  const pipe = new Pipeline(renderer, stage.tex, quality), film = new Director(stage); await step();
  // 두 장면의 재질을 병렬로 컴파일한다. 기다리는 동안에도 화면은 멈추지 않는다
  const { scene, eye } = stage, cam = film.cam[0];
  await Promise.all([scene, eye.scene, eye.overlay].map((s) => renderer.compileAsync(s, cam)).concat(shadowShaders(renderer, scene, cam), shadowShaders(renderer, eye.scene, cam))); progress(0.8); await paint();

  const wide = (h) => Math.round((h * 16) / 9 / 2) * 2;
  // h: 안쪽에서 그리는 높이, o: 화면에 내보내는 높이
  const size = (h, o = gov.out(h)) => { if (canvas.width !== wide(o) || canvas.height !== o) renderer.setSize(wide(o), o, false); pipe.resize(wide(h), h, wide(o)); film.height = h; };
  const draw = (t) => { const [a, b, k] = film.at(t); pipe.render(a, b, k); };
  if (params.has('dev')) { size(1080, 1080); window.__film = { draw, gov, size: (w, h, o = h) => size(h, o), renderer, pipe, stage, film, load: performance.now() }; window.__ready = true; $('cover').remove(); return; }

  // 예열: 숏마다 한 번씩 작게 그려 남은 준비(그림자용 셰이더, 텍스처 올리기)를 끝낸다
  size(180); for (const s of SHOTS) { draw(s.start + 1.6); await pause(); } draw(DURATION - 0.25); progress(0.9); await paint();
  if (params.has('h')) gov.pin(parseInt(params.get('h'), 10)); else await gov.benchmark(size, draw, quality); // ?h=1080: 그리는 높이를 고정
  progress(1); await paint();

  // 시계: 탭이 가려진 동안은 멈춘다
  const clock = { origin: 0, held: null, away: 0 }, wrap = (t) => ((t % DURATION) + DURATION) % DURATION;
  const now = (ts) => clock.held ?? wrap((ts + gov.lead() - clock.origin) / 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clock.away = performance.now(); else if (clock.away) { if (clock.origin) clock.origin += performance.now() - clock.away; clock.away = 0; gov.last = 0; } });
  gov.onResize = size; size(gov.height()); addEventListener('resize', () => gov.fit());
  for (let i = quality.cutPasses * 2; i > 0; i--) draw(0);
  const t0 = params.has('t') ? wrap(parseFloat(params.get('t')) || 0) : 0, ui = attachControls({ clock, now, note: $('hud') });

  let shot = null, n = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!clock.origin) { clock.origin = ts - t0 * 1000; $('cover').className = 'open'; }
    if (++n % gov.every) return;
    const t = now(ts), s = shotAt(t); if (s !== shot) { gov.cut(shot, s); shot = s; }
    gov.begin(ts); draw(t); gov.end(); ui.update(t, s, gov);
    if (window.__probe) window.__probe(ts, t, s.id, gov);
  }
  requestAnimationFrame(frame);
}

start().catch((e) => { console.error(e); fail('장면을 준비하는 중에 문제가 생겼습니다. 새로고침해도 같다면 그래픽 드라이버를 최신으로 올려 주세요.'); });
