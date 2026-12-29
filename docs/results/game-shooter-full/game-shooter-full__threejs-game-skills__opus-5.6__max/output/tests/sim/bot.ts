import type { Sim } from '../../src/sim/sim.ts';
import type { Intent } from '../../src/sim/types.ts';

export interface Skill {
  name: string;
  /** 상황을 다시 판단하는 간격(초) = 반응 속도 */
  reaction: number;
  /** 조준 오차(도, 표준편차) */
  aimNoise: number;
  /** 위협을 알아채고 대시할 확률 */
  dodge: number;
  /** 사격 버튼을 누르고 있는 비율 */
  trigger: number;
  /** 이 거리 안으로 들어온 적만 피한다 */
  evadeRange: number;
  /** 쏘느라 발이 멈추는 비율 */
  still: number;
  /** 등 뒤(조준 방향 반대)에서 오는 적을 알아채는 거리 */
  backAware: number;
}

export const SKILLS: Record<string, Skill> = {
  novice: { name: '초보', reaction: 0.36, aimNoise: 6.5, dodge: 0.3, trigger: 0.8, evadeRange: 3.4, still: 0.42, backAware: 2 },
  average: { name: '보통', reaction: 0.24, aimNoise: 3.8, dodge: 0.6, trigger: 0.92, evadeRange: 4.6, still: 0.22, backAware: 3.5 },
  good: { name: '숙련', reaction: 0.14, aimNoise: 2, dodge: 0.9, trigger: 1, evadeRange: 7, still: 0.04, backAware: 7 },
};

/** 난이도 측정용 봇. 플레이어와 같은 Intent만 쓰고, 화면에 보이는 것만 보고 움직인다 */
export function createBot(skill: Skill, rng: () => number) {
  const intent: Intent = { moveX: 0, moveZ: 0, aimX: 0, aimZ: -5, fire: false, dash: false };
  let think = 0;
  let orbit = rng() > 0.5 ? 1 : -1;
  let orbitTimer = 3;
  let errA = 0;
  let wantDash = false;

  const gauss = () => {
    const u = Math.max(1e-6, rng());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
  };

  return (sim: Sim, dt: number): Intent => {
    intent.dash = false;
    think -= dt;
    orbitTimer -= dt;
    if (orbitTimer <= 0) {
      orbitTimer = 2.5 + rng() * 3;
      if (rng() < 0.5) orbit = -orbit;
    }
    if (think > 0) return intent;
    think = skill.reaction * (0.7 + rng() * 0.6);
    if (wantDash) {
      intent.dash = true;
      wantDash = false;
    }

    const p = sim.player;
    let mx = 0;
    let mz = 0;
    let danger = 0;

    // 표적: 가까운 적 우선, 조준 중인 저격 드론은 가중
    let best: { x: number; z: number; vx: number; vz: number } | null = null;
    let bestScore = Infinity;
    for (const e of sim.enemies) {
      if (!e.active || !sim.isOnScreen(e.x, e.z, 0)) continue;
      const dx = e.x - p.x;
      const dz = e.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      const blocked = !sim.arena.hasLineOfSight(p.x, p.z, e.x, e.z, 0.1);
      const score = d + (blocked ? 12 : 0) - (e.state === 'aim' ? 4 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
      // 회피 이동
      const behind = (dx * p.aimX + dz * p.aimZ) / d < -0.2;
      const range = behind ? Math.min(skill.backAware, skill.evadeRange) : skill.evadeRange;
      const w = e.kind === 1 ? Math.max(0, range * 0.8 - d) * 0.15 : Math.max(0, range - d) * 0.42;
      mx -= (dx / d) * w;
      mz -= (dz / d) * w;
      if (e.kind !== 1 && d < 2.1 && e.stun <= 0 && (!behind || d < skill.backAware)) danger = Math.max(danger, 1);

      if (e.state === 'aim') {
        const along = dx * -e.aimDx + dz * -e.aimDz;
        const side = (p.x - e.x) * -e.aimDz + (p.z - e.z) * e.aimDx;
        if (along > 0 && Math.abs(side) < 1.6) {
          const s = side >= 0 ? 1 : -1;
          const urgency = e.locked ? 3 : 1;
          mx += -e.aimDz * s * urgency;
          mz += e.aimDx * s * urgency;
          if (e.locked && Math.abs(side) < 0.9) danger = Math.max(danger, 0.9);
        }
      }
    }

    const b = sim.boss;
    if (b.active) {
      const dx = b.x - p.x;
      const dz = b.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      if (sim.isOnScreen(b.x, b.z, 1) && (b.open || !best || bestScore > 5)) best = b;
      const w = Math.max(0, 9 - d) * 0.5;
      mx -= (dx / d) * w;
      mz -= (dz / d) * w;
      if (b.state === 'chargeWarn' || b.state === 'charge') {
        const side = (p.x - b.x) * -b.laneDz + (p.z - b.z) * b.laneDx;
        const s = side >= 0 ? 1 : -1;
        mx += -b.laneDz * s * 5;
        mz += b.laneDx * s * 5;
        if (b.laneLocked && Math.abs(side) < 2.2) danger = 1;
      }
      for (const m of b.marks) {
        const ex = p.x - m.x;
        const ez = p.z - m.z;
        const md = Math.hypot(ex, ez) || 1;
        if (md < 4) {
          mx += (ex / md) * 1.4;
          mz += (ez / md) * 1.4;
        }
      }
    }

    // 다가오는 탄 피하기
    const eb = sim.enemyBullets;
    for (let i = 0; i < eb.count; i += 1) {
      const rx = p.x - eb.x[i];
      const rz = p.z - eb.z[i];
      const speed = Math.hypot(eb.vx[i], eb.vz[i]) || 1;
      const ux = eb.vx[i] / speed;
      const uz = eb.vz[i] / speed;
      const along = rx * ux + rz * uz;
      if (along < 0 || along > speed * 0.8) continue;
      const side = rx * -uz + rz * ux;
      if (Math.abs(side) > 1.15) continue;
      const s = side >= 0 ? 1 : -1;
      const w = (1.2 - Math.abs(side)) * (2.6 - along / (speed * 0.8));
      mx += -uz * s * w * 1.8;
      mz += ux * s * w * 1.8;
      if (along < speed * 0.2 && Math.abs(side) < 0.62) danger = Math.max(danger, 0.85);
    }

    // 벽과 모서리를 피하면서 가운데 주변을 돈다
    const r = Math.hypot(p.x, p.z) || 1;
    if (r > 10) {
      mx -= (p.x / r) * (r - 10) * 0.35;
      mz -= (p.z / r) * (r - 10) * 0.35;
    }
    if (r < 5) {
      mx += (p.x / r) * (5 - r) * 0.5;
      mz += (p.z / r) * (5 - r) * 0.5;
    }
    mx += (-p.z / r) * orbit * 0.55;
    mz += (p.x / r) * orbit * 0.55;

    const ml = Math.hypot(mx, mz);
    const frozen = rng() < skill.still && danger === 0;
    intent.moveX = ml > 0.2 && !frozen ? mx / ml : 0;
    intent.moveZ = ml > 0.2 && !frozen ? mz / ml : 0;

    if (danger > 0 && p.invuln <= 0 && p.dashCd <= 0 && rng() < skill.dodge * danger) {
      wantDash = true;
      think = Math.min(think, 0.05);
    }

    if (best) {
      errA = gauss() * skill.aimNoise * (Math.PI / 180);
      const dist = Math.hypot(best.x - p.x, best.z - p.z);
      const lead = dist / 30 + skill.reaction * 0.4;
      const tx = best.x + best.vx * lead - p.x;
      const tz = best.z + best.vz * lead - p.z;
      const c = Math.cos(errA);
      const s = Math.sin(errA);
      intent.aimX = p.x + tx * c - tz * s;
      intent.aimZ = p.z + tx * s + tz * c;
      intent.fire = rng() < skill.trigger;
    } else {
      intent.fire = false;
      intent.aimX = p.x - (p.x / r) * 6;
      intent.aimZ = p.z - (p.z / r) * 6;
    }
    return intent;
  };
}

/** 보통 사람이 고를 법한 강화 순서 */
export function pickUpgrade(sim: Sim, rng: () => number): number {
  const order = ['split', 'fireRate', 'pierce', 'dashCooldown', 'moveSpeed', 'heal'];
  if (sim.player.hp <= 2) order.unshift('heal');
  // 셋 중 하나는 기분에 따라 고른다
  if (rng() < 0.35) return Math.floor(rng() * sim.offered.length);
  for (const id of order) {
    const i = sim.offered.indexOf(id as never);
    if (i >= 0) return i;
  }
  return 0;
}
