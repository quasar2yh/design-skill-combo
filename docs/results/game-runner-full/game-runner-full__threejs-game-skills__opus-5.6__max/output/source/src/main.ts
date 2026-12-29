import { Game } from './game/Game';
import { installQa } from './qa';

async function boot(): Promise<void> {
  const game = new Game();
  const started = game.start();
  // 검사 도구는 주소에 ?qa=1을 붙였을 때만 켠다.
  if (new URLSearchParams(window.location.search).has('qa')) installQa(game, started);
  await started;
}

boot().catch((error: unknown) => {
  console.error(error);
  const notice = document.getElementById('notice');
  if (!notice) return;
  notice.hidden = false;
  notice.textContent = '이 브라우저에서 3D 화면을 열지 못했습니다. WebGL2를 지원하는 최신 브라우저로 다시 열어 주세요.';
});
