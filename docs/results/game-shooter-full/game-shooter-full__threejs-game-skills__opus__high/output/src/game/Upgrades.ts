import { PLAYER } from './config';

export type UpgradeId = 'rate' | 'speed' | 'pierce' | 'heal' | 'dashcd' | 'twin';

export interface PlayerStats {
  fireRate: number;
  speed: number;
  pierce: number;
  dashCooldown: number;
  shots: number;
}

export function baseStats(): PlayerStats {
  return {
    fireRate: PLAYER.fireRate,
    speed: PLAYER.speed,
    pierce: 0,
    dashCooldown: PLAYER.dashCooldown,
    shots: 1,
  };
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  desc: string;
  short: string;
  max: number;
  icon: string;
}

// Simple line icons (24x24 viewBox), stroked in CSS.
const ICONS: Record<UpgradeId, string> = {
  rate: '<path d="M4 7h10M4 12h14M4 17h10"/><path d="M16 5l4 2-4 2M18 10l4 2-4 2M16 15l4 2-4 2"/>',
  speed: '<path d="M3 12h7M5 7h7M5 17h7"/><path d="M13 4l7 8-7 8"/>',
  pierce: '<circle cx="9" cy="12" r="3.5"/><circle cx="16" cy="12" r="3.5"/><path d="M2 12h20M19 9l3 3-3 3"/>',
  heal: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9v6M9 12h6"/>',
  dashcd: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l3 2M9 2h6"/>',
  twin: '<path d="M4 18L12 6l8 12"/><circle cx="12" cy="6" r="2"/><path d="M4 18l-1 2M20 18l1 2"/>',
};

export const UPGRADES: UpgradeDef[] = [
  { id: 'rate', name: '연사 +20%', desc: '초당 발사 수가 20% 늘어납니다.', short: '연사', max: 4, icon: ICONS.rate },
  { id: 'speed', name: '이동 속도 +10%', desc: '최고 이동 속도가 10% 빨라집니다.', short: '속도', max: 3, icon: ICONS.speed },
  { id: 'pierce', name: '관통 1회', desc: '탄이 적 하나를 꿰뚫고 다음 적까지 맞힙니다.', short: '관통', max: 2, icon: ICONS.pierce },
  { id: 'heal', name: '체력 2 회복', desc: '내구도를 2칸 수리합니다. 가득 차 있으면 점수 +300.', short: '수리', max: 99, icon: ICONS.heal },
  { id: 'dashcd', name: '대시 재사용 -0.5초', desc: '대시 재사용 대기 시간이 0.5초 줄어듭니다.', short: '대시', max: 3, icon: ICONS.dashcd },
  { id: 'twin', name: '탄 2갈래', desc: '한 번에 두 갈래로 탄을 발사합니다.', short: '2갈래', max: 1, icon: ICONS.twin },
];

export function applyUpgrade(id: UpgradeId, stats: PlayerStats): void {
  switch (id) {
    case 'rate':
      stats.fireRate *= 1.2;
      break;
    case 'speed':
      stats.speed *= 1.1;
      break;
    case 'pierce':
      stats.pierce += 1;
      break;
    case 'dashcd':
      stats.dashCooldown = Math.max(PLAYER.dashCooldownMin, stats.dashCooldown - 0.5);
      break;
    case 'twin':
      stats.shots = 2;
      break;
    case 'heal':
      break; // handled by Game (needs hp)
  }
}

/** Pick 3 distinct, still-available upgrades with the seeded RNG. */
export function rollUpgrades(taken: Record<UpgradeId, number>, rng: () => number): UpgradeDef[] {
  const pool = UPGRADES.filter((u) => taken[u.id] < u.max);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export function emptyTaken(): Record<UpgradeId, number> {
  return { rate: 0, speed: 0, pierce: 0, heal: 0, dashcd: 0, twin: 0 };
}
