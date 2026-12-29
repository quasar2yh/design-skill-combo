import { CFG, GATES } from './config.ts';
import type { Sim } from './sim.ts';
import type { KindId } from './types.ts';
import { Kind } from './types.ts';

interface PendingUnit {
  at: number;
  kind: KindId;
  gate: number;
  lateral: number;
}

/**
 * 웨이브 진행. 무리마다 게이트를 고르고, 경보를 울린 뒤 드론을 한 기씩 내보낸다.
 * 게이트는 "지금 화면에 보이지 않는 곳"만 쓴다.
 */
export class WaveDirector {
  time = 0;
  private groupIndex = 0;
  private wave = 0;
  private readonly pending: PendingUnit[] = [];
  private lastGate = -1;
  private unspawned = 0;

  begin(wave: number): void {
    this.wave = wave;
    // 웨이브 이름이 떠 있는 동안 경보를 울려, 이름이 사라질 때 첫 무리가 들이닥친다
    this.time = -CFG.flow.introTime;
    this.groupIndex = 0;
    this.pending.length = 0;
    this.unspawned = 0;
    const def = CFG.waves[wave];
    if (!def) return;
    for (const g of def.groups) this.unspawned += (g.rusher ?? 0) + (g.sniper ?? 0) + (g.splitter ?? 0);
  }

  reset(): void {
    this.pending.length = 0;
    this.unspawned = 0;
    this.groupIndex = 0;
    this.time = 0;
    this.lastGate = -1;
  }

  /** 아직 나오지 않은 적의 수 */
  get waiting(): number {
    return this.unspawned;
  }

  get done(): boolean {
    return this.unspawned === 0;
  }

  update(sim: Sim, dt: number): void {
    const def = CFG.waves[this.wave];
    if (!def) return;
    this.time += dt;

    const next = def.groups[this.groupIndex];
    if (next) {
      const lead = next.t - CFG.flow.gateWarn;
      if (
        this.groupIndex > 0 &&
        this.pending.length === 0 &&
        sim.aliveCount() <= CFG.flow.hurryBelow &&
        this.time < lead
      ) {
        this.time = lead;
      }
      if (this.time >= lead) {
        this.schedule(sim, next.t);
        this.groupIndex += 1;
      }
    }

    for (let i = this.pending.length - 1; i >= 0; i -= 1) {
      const u = this.pending[i];
      if (this.time < u.at) continue;
      this.pending.splice(i, 1);
      this.unspawned -= 1;
      sim.spawnFromGate(u.kind, u.gate, u.lateral);
    }
  }

  private schedule(sim: Sim, at: number): void {
    const g = CFG.waves[this.wave].groups[this.groupIndex];
    const units: KindId[] = [];
    for (let i = 0; i < (g.splitter ?? 0); i += 1) units.push(Kind.Splitter);
    for (let i = 0; i < (g.sniper ?? 0); i += 1) units.push(Kind.Sniper);
    for (let i = 0; i < (g.rusher ?? 0); i += 1) units.push(Kind.Rusher);
    const gates = this.pickGates(sim, Math.max(1, Math.min(g.gates ?? 1, units.length)));
    const counts = new Array<number>(gates.length).fill(0);
    units.forEach((kind, i) => {
      const slot = i % gates.length;
      const order = counts[slot];
      counts[slot] += 1;
      // 게이트 폭 안에서 좌우로 번갈아 세운다
      const lateral = ((order % 3) - 1) * 1.45 + (sim.rng() - 0.5) * 0.5;
      this.pending.push({ at: at + order * CFG.flow.spawnGap, kind, gate: gates[slot], lateral });
    });
    gates.forEach((gate, i) => sim.emit({ type: 'gateWarn', gate, count: counts[i] }));
  }

  /** 화면 밖 게이트를 우선하고, 직전에 쓴 게이트는 뒤로 미룬다. 모두 보이면 가장 먼 곳을 쓴다 */
  pickGates(sim: Sim, count: number): number[] {
    const p = sim.player;
    const scored = GATES.map((g) => {
      const x = g.dx * CFG.arena.half;
      const z = g.dz * CFG.arena.half;
      const visible = sim.isOnScreen(x, z, 0.5);
      const dist = Math.hypot(x - p.x, z - p.z);
      let score = sim.rng() * 10;
      if (visible) score -= 100 - dist;
      if (g.id === this.lastGate) score -= 7;
      return { id: g.id, score };
    });
    scored.sort((a, b) => b.score - a.score);
    const picked = scored.slice(0, count).map((s) => s.id);
    this.lastGate = picked[picked.length - 1];
    return picked;
  }
}
