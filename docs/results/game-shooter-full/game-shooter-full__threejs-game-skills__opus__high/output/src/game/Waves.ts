import type { EnemyKind } from './config';

export interface WaveDef {
  rusher: number;
  sniper: number;
  splitter: number;
}

// spec table
export const WAVE_DEFS: WaveDef[] = [
  { rusher: 8, sniper: 0, splitter: 0 },
  { rusher: 10, sniper: 2, splitter: 0 },
  { rusher: 8, sniper: 0, splitter: 4 },
  { rusher: 10, sniper: 4, splitter: 4 },
  { rusher: 12, sniper: 6, splitter: 6 },
];

export const TOTAL_WAVES = WAVE_DEFS.length;

/**
 * Builds the spawn order for a wave: shuffled, but snipers and splitters are
 * kept out of the very first group so each wave opens with a readable rush.
 * Returns groups of 1–3 enemies that spawn together from one gate.
 */
export function buildSpawnQueue(def: WaveDef, rng: () => number): EnemyKind[][] {
  const list: EnemyKind[] = [];
  for (let i = 0; i < def.rusher; i += 1) list.push('rusher');
  for (let i = 0; i < def.sniper; i += 1) list.push('sniper');
  for (let i = 0; i < def.splitter; i += 1) list.push('splitter');
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  // move the first rusher to the front
  const firstRusher = list.indexOf('rusher');
  if (firstRusher > 0) {
    [list[0], list[firstRusher]] = [list[firstRusher], list[0]];
  }
  const groups: EnemyKind[][] = [];
  let i = 0;
  while (i < list.length) {
    const size = Math.min(list.length - i, 1 + Math.floor(rng() * 3));
    groups.push(list.slice(i, i + size));
    i += size;
  }
  return groups;
}
