import { CFG } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import { BOSS_WAVE } from '../sim/sim.ts';
import type { HurtCause, UpgradeId } from '../sim/types.ts';

export type EnemyName = 'rusher' | 'sniper' | 'splitter';

export const ENEMY_LABEL: Record<EnemyName, string> = { rusher: '돌진', sniper: '저격', splitter: '분열' };

/** 웨이브마다 한 줄. 새로 나오는 적의 대처법을 알려 준다 */
export const WAVE_HINT = [
  '돌진 드론: 가까이 붙기 전에 거리를 두고 쏘세요',
  '저격 드론: 붉은 선이 굵어지면 옆으로 대시하세요',
  '분열 드론: 부서지면 작은 드론 둘로 갈라집니다',
  '세 종류가 함께 옵니다. 상자를 등지고 싸우세요',
  '마지막 웨이브입니다. 이 뒤에 보스가 옵니다',
];

export const BOSS_HINT = '장갑이 닫혀 있을 때는 피해를 줄 수 없습니다. 열린 틈을 노리세요';

export const DEATH_TIP: Record<HurtCause, string> = {
  contact: '드론이 몰리면 대시로 빠져나오세요. 대시하는 동안에는 부딪혀도 다치지 않습니다.',
  sniper: '조준선이 굵어지며 깜빡이면 방향이 고정된 것입니다. 그때 옆으로 대시하면 피할 수 있습니다.',
  barrage: '탄과 탄 사이의 틈으로 지나가거나, 대시로 탄막을 통과하세요.',
  boss: '바닥에 붉은 길이 깔리면 옆으로 비키세요. 보스가 상자에 부딪히면 더 오래 멈춥니다.',
};

export interface UpgradeText {
  name: string;
  desc: string;
  before: string;
  after: string;
}

const num = (v: number, digits = 1): string => v.toFixed(digits).replace(/\.0$/, '');

/** 강화 카드에 적을 내용. 고르기 전후 수치를 지금 상태에서 계산한다 */
export function upgradeText(id: UpgradeId, sim: Sim): UpgradeText {
  const s = sim.stats;
  const U = CFG.upgrades;
  switch (id) {
    case 'fireRate':
      return { name: '연사 +20%', desc: '더 촘촘하게 쏩니다', before: `초당 ${num(s.fireRate)}발`, after: `${num(s.fireRate * U.fireRate)}발` };
    case 'moveSpeed':
      return { name: '이동 속도 +10%', desc: '더 빨리 거리를 벌립니다', before: `초속 ${num(s.speed)}m`, after: `${num(s.speed * U.moveSpeed)}m` };
    case 'pierce':
      return { name: '관통 +1', desc: '탄이 적을 뚫고 지나갑니다', before: `관통 ${s.pierce}회`, after: `${s.pierce + 1}회` };
    case 'heal':
      return { name: '체력 2 회복', desc: '망가진 부품을 고칩니다', before: `체력 ${sim.player.hp}`, after: `${Math.min(CFG.player.hp, sim.player.hp + U.heal)}` };
    case 'dashCooldown':
      return { name: '대시 재사용 -0.5초', desc: '더 자주 빠져나갑니다', before: `${num(s.dashCooldown)}초`, after: `${num(Math.max(U.dashCooldownMin, s.dashCooldown - U.dashCooldown))}초` };
    case 'split':
      return { name: '탄 2갈래', desc: '한 번에 두 발이 갈라져 나갑니다', before: '1발', after: '2발' };
  }
}

export interface Composition {
  name: EnemyName;
  count: number;
}

export function composition(wave: number): Composition[] {
  const def = CFG.waves[wave];
  if (!def) return [];
  const total: Record<EnemyName, number> = { rusher: 0, sniper: 0, splitter: 0 };
  for (const g of def.groups) {
    total.rusher += g.rusher ?? 0;
    total.sniper += g.sniper ?? 0;
    total.splitter += g.splitter ?? 0;
  }
  return (['rusher', 'sniper', 'splitter'] as const).filter((n) => total[n] > 0).map((name) => ({ name, count: total[name] }));
}

export const waveTitle = (wave: number): string => (wave === BOSS_WAVE ? '관제 코어' : `웨이브 ${wave + 1}`);

export const comma = (v: number): string => Math.round(v).toLocaleString('ko-KR');

export function clock(seconds: number): string {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}분 ${String(s % 60).padStart(2, '0')}초`;
}
