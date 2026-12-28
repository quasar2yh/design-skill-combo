/** 기록 보관. 저장소가 막힌 브라우저에서도 게임은 돌아가야 하므로 실패는 조용히 넘긴다. */
const PREFIX = 'yeoubul.';

export function read(key, fallback = 0) {
  try {
    const value = Number(localStorage.getItem(PREFIX + key));
    return Number.isFinite(value) ? value || fallback : fallback;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, String(Math.round(value)));
  } catch {
    // 이번 방문 동안만 기억한다.
  }
}
