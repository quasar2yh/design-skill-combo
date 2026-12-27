import { BEST_SCORE_KEY } from './config';

export function loadBest(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const value = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0; // storage disabled (private mode) — keep the session best only
  }
}

export function saveBest(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(Math.floor(score)));
  } catch {
    // ignore: storage unavailable
  }
}
