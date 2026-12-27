import { Game } from './game.js';

function boot() {
  const canvas = document.getElementById('game');
  try {
    new Game(canvas);
  } catch (err) {
    console.error(err);
    const msg = document.createElement('div');
    msg.className = 'overlay';
    msg.innerHTML = '<div class="panel small-panel"><h2 class="modal-title">시작할 수 없어요</h2><p class="modal-sub">이 브라우저에서 WebGL을 사용할 수 없거나 오류가 발생했어요.</p></div>';
    document.getElementById('app').appendChild(msg);
  }
}

boot();
