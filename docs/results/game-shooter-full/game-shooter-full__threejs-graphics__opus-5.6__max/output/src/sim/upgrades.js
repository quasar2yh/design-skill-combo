// 웨이브 사이 강화. 후보 6개 중 3개를 무작위로 제시합니다.

import { CONFIG } from '../config.js';

const U = CONFIG.upgrades;
const W = CONFIG.weapon;
const P = CONFIG.player;
const D = CONFIG.dash;

export const createStats = () => ({
  fireRate: 0, // 선택 횟수
  speed: 0,
  pierce: 0,
  dash: 0,
  split: 0,
});

export const fireRateOf = (s) => W.fireRate * (1 + U.fireRate * s.fireRate);
export const speedOf = (s) => P.speed * (1 + U.speed * s.speed);
export const dashCooldownOf = (s) => Math.max(D.minCooldown, D.cooldown - U.dash * s.dash);
export const pierceOf = (s) => U.pierce * s.pierce;
export const barrelsOf = (s) => (s.split ? 2 : 1);

const n1 = (v) => v.toFixed(1);

/** preview는 카드에 "현재 → 이후"로 보여 줄 값입니다. */
const UPGRADES = [
  {
    id: 'fireRate',
    name: '연사',
    gain: '+20%',
    effect: '더 빨리 쏩니다',
    available: () => true,
    preview: (s) => [`${n1(fireRateOf(s))}`, `${n1(fireRateOf({ ...s, fireRate: s.fireRate + 1 }))}`, '초당 발사'],
    apply: (w) => w.stats.fireRate++,
  },
  {
    id: 'speed',
    name: '이동 속도',
    gain: '+10%',
    effect: '더 빨리 움직입니다',
    available: () => true,
    preview: (s) => [`${n1(speedOf(s))}`, `${n1(speedOf({ ...s, speed: s.speed + 1 }))}`, '초속 m'],
    apply: (w) => w.stats.speed++,
  },
  {
    id: 'pierce',
    name: '관통',
    gain: '+1회',
    effect: '탄이 적을 뚫고 나갑니다',
    available: () => true,
    preview: (s) => [`${pierceOf(s)}`, `${pierceOf(s) + U.pierce}`, '관통 횟수'],
    apply: (w) => w.stats.pierce++,
  },
  {
    id: 'heal',
    name: '체력 회복',
    gain: `+${U.heal}`,
    effect: '손상 부위를 수리합니다',
    // 체력이 가득 찼을 때는 의미 없는 카드가 되므로 후보에서 뺍니다.
    available: (w) => w.player.hp < P.hp,
    preview: (s, w) => [`${w.player.hp}`, `${Math.min(P.hp, w.player.hp + U.heal)}`, '체력'],
    apply: (w) => {
      w.player.hp = Math.min(P.hp, w.player.hp + U.heal);
    },
  },
  {
    id: 'dash',
    name: '대시 재사용',
    gain: `−${U.dash}초`,
    effect: '더 자주 피할 수 있습니다',
    available: (w) => dashCooldownOf(w.stats) > D.minCooldown + 1e-6,
    preview: (s) => [`${n1(dashCooldownOf(s))}`, `${n1(dashCooldownOf({ ...s, dash: s.dash + 1 }))}`, '재사용 초'],
    apply: (w) => w.stats.dash++,
  },
  {
    id: 'split',
    name: '탄 2갈래',
    gain: '×2',
    effect: '두 발을 나란히 쏩니다',
    available: (w) => !w.stats.split,
    preview: () => ['1', '2', '한 번에 쏘는 탄'],
    apply: (w) => {
      w.stats.split = 1;
    },
  },
];

export const upgradeById = (id) => UPGRADES.find((u) => u.id === id);

export function rollUpgrades(world, rng, count = 3) {
  const pool = UPGRADES.filter((u) => u.available(world));
  return rng.shuffle(pool).slice(0, count);
}
