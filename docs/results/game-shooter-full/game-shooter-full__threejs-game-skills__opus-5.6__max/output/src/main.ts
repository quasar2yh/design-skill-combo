import * as THREE from 'three';
import { Game } from './core/game.ts';
import { isSoftware, pickQuality, SOFT } from './core/quality.ts';
import { BOSS_WAVE } from './sim/sim.ts';

function startWave(params: URLSearchParams): number {
  const raw = params.get('wave');
  if (raw === null) return 0;
  if (raw === 'boss') return BOSS_WAVE;
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) ? Math.min(BOSS_WAVE, Math.max(0, n - 1)) : 0;
}

function showFailure(message: string): void {
  const boot = document.querySelector<HTMLElement>('.boot');
  if (!boot) return;
  boot.classList.remove('gone');
  boot.classList.add('failed');
  const p = boot.querySelector('p');
  if (p) p.textContent = message;
}

async function boot(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('#view');
  const ui = document.querySelector<HTMLElement>('#ui');
  if (!canvas || !ui) throw new Error('화면 요소를 찾지 못했습니다.');
  const params = new URLSearchParams(window.location.search);

  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
  if (!gl) {
    showFailure('이 브라우저에서는 WebGL 2를 쓸 수 없어 게임을 열지 못합니다. 최신 크롬, 엣지, 사파리, 파이어폭스에서 열어 주세요.');
    return;
  }

  // 갑판 글자를 텍스처로 굽기 전에 글꼴이 준비돼 있어야 한다
  await Promise.all([
    document.fonts.load('80px "Deck Display"', '반응로 0123'),
    document.fonts.load('500 16px "Deck UI"', '가'),
    document.fonts.load('700 16px "Deck UI"', '가'),
  ]).catch(() => undefined);

  const software = isSoftware(gl);
  const quality = pickQuality(params, software);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setClearColor('#05070a', 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  // 한 프레임을 여러 번에 나눠 그리므로 통계는 직접 초기화한다
  renderer.info.autoReset = false;

  const seed = params.has('seed') ? Number(params.get('seed')) : NaN;
  const game = new Game(canvas, ui, renderer, {
    quality,
    startWave: startWave(params),
    god: params.has('god'),
    seed: Number.isFinite(seed) ? seed : null,
  });

  if (software && quality === SOFT) {
    game.ui.screens.setNotice('그래픽 가속이 꺼져 있어 화질을 낮췄습니다. 브라우저 설정에서 켤 수 있습니다.');
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    game.pause();
    showFailure('그래픽 장치 연결이 끊겼습니다. 새로고침하면 다시 시작할 수 있습니다.');
  });

  if (params.has('debug') || params.has('test')) {
    const { installDebug } = await import('./debug/debug.ts');
    await installDebug(game, renderer, params);
  }

  game.run();
  requestAnimationFrame(() => document.querySelector('.boot')?.classList.add('gone'));
}

boot().catch((error: unknown) => {
  console.error(error);
  showFailure('게임을 여는 중 문제가 생겼습니다. 새로고침해 주세요.');
});
