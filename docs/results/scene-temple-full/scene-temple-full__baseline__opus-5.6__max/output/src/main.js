import * as THREE from 'three';
import { R } from './engine/core.js';
import { World } from './scene/world.js';
import { Player } from './player.js';
import { Hud } from './hud.js';
import { clamp } from './timeline.js';

const $ = id => document.getElementById(id), veil = $('veil'), msg = $('msg'), bar = $('bar'), canvas = $('film'), stage = $('stage');
const query = new URLSearchParams(location.search);
const fail = text => { veil.className = 'fail'; msg.textContent = text; if (!veil.isConnected) stage.append(veil); };
// 화면을 한 번 그릴 틈(탭이 가려져 있어도 멈추지 않는다)
const pause = () => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(go)); setTimeout(go, 80); });
const step = async k => { bar.style.transform = `scaleX(${k})`; await pause(); };

async function boot() {
  const ctx = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: query.has('shot') });
  if (!ctx || !(ctx.getExtension('EXT_color_buffer_float') || ctx.getExtension('EXT_color_buffer_half_float'))) return fail('이 브라우저에서는 장면을 그릴 수 없습니다. 하드웨어 가속을 켜거나 최신 Chrome, Edge, Firefox, Safari에서 열어 주세요.');
  const gl = R.gl = new THREE.WebGLRenderer({ canvas, context: ctx });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false; gl.info.autoReset = false; THREE.ColorManagement.enabled = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('그래픽 장치가 초기화되어 재생이 멈췄습니다. 페이지를 새로고침하면 다시 재생됩니다.'); });

  const world = new World(), player = new Player(world, canvas, stage), mark = [performance.now()];
  await world.build(step); mark.push(performance.now());
  player.layout(); world.post.size(...player.dims(0), world.Q);
  await world.compile(); mark.push(performance.now()); await step(0.88);
  world.reflect(); player.glance();
  // 시각마다 한 장씩 미리 그려 텍스처와 셰이더를 모두 올려 둔다
  for (const t of player.slow ? [5.6, 13.1, 18.0] : [0.6, 2.4, 4.5, 5.6, 8.5, 12.3, 13.1, 14.6, 16.6, 18.0, 19.6]) { player.draw(t); await pause(); }
  mark.push(performance.now()); await step(0.95);
  const manual = query.has('manual');
  if (!manual) await player.calibrate(pause);
  mark.push(performance.now());
  player.prepare(); player.draw(0); await step(1);

  let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (player.layout()) player.prepare(); player.still = true; }, 120); });
  const hud = new Hud(stage, player); player.onFrame = (s, p) => hud.update(s, p); if (query.has('hud')) hud.toggle(true);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Space') { e.preventDefault(); player.toggle(); }
    else if (e.code === 'KeyH') hud.toggle();
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); player.playing = false; player.seek(player.t + (e.code === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 0.5 : 1 / 30)); }
  });
  // 점검용: 주소에 ?manual 을 붙이면 재생하지 않고 temple.seek(초)로 한 장씩 볼 수 있다
  window.temple = { world, player, hud, gl, post: world.post, Q: world.Q, scene: world.scene, cam: world.cam, load: mark.slice(1).map((m, i) => Math.round(m - mark[i])), seek(t) { if (manual) return world.frame(t); player.playing = false; player.seek(t); }, resize(w, h) { gl.setSize(w, h, false); world.post.size(w, h, world.Q); } };
  window.templeReady = true;
  if (manual) { veil.remove(); return; }
  const at = parseFloat(query.get('t')); veil.classList.add('gone'); setTimeout(() => veil.remove(), 700);
  player.start(Number.isFinite(at) ? clamp(at, 0, 19.99) : 0);
}
boot().catch(e => { console.error(e); fail('장면을 준비하다가 문제가 생겼습니다. 페이지를 새로고침해 주세요.'); });
