const PREFIX = 'reactor-stand.';

/** 저장소를 막아 둔 브라우저에서도 게임은 그대로 돌아가야 하므로 실패를 조용히 넘긴다 */
export function load<T extends number | boolean>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const value: unknown = JSON.parse(raw);
    return typeof value === typeof fallback && (typeof value !== 'number' || Number.isFinite(value)) ? (value as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: number | boolean): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // 저장하지 못해도 진행에는 지장이 없다
  }
}
