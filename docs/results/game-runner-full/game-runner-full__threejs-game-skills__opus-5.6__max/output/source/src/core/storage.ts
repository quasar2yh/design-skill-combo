/** 저장소가 막힌 환경(사생활 보호 모드 등)에서도 게임은 그대로 돌아가야 한다. */
export function readText(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

export function readNumber(key: string): number {
  const value = Number.parseInt(readText(key), 10);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function writeText(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // 저장하지 못해도 이번 판의 기록은 화면에 남는다.
  }
}
