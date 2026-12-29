// 웨이브 진행: 편대 등장 → 정리 → 5초 휴식 → 강화 선택 → 다음 웨이브 → … → 보스

import { CONFIG } from '../config.js';
import { TYPE, TYPE_KEY } from './enemies.js';
import { rollUpgrades } from './upgrades.js';

const F = CONFIG.flow;
const A = CONFIG.arena;

/** 화면 밖 가장자리 네 곳(북·동·남·서)의 문 */
export const GATES = [
  { id: 0, x: 0, z: -(A.half + A.spawnOut), nx: 0, nz: 1 },
  { id: 1, x: A.half + A.spawnOut, z: 0, nx: -1, nz: 0 },
  { id: 2, x: 0, z: A.half + A.spawnOut, nx: 0, nz: -1 },
  { id: 3, x: -(A.half + A.spawnOut), z: 0, nx: 1, nz: 0 },
];

export const TOTAL_WAVES = CONFIG.waves.length + 1;

export class Director {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    this.wave = 0;
    this.t = 0;
    this.squads = [];
    this.index = 0;
    this.pending = 0;
    this.restT = 0;
    this.lastGate = -1;
    this.offer = null;
  }

  get isBossWave() {
    return this.wave === TOTAL_WAVES;
  }

  /** 아직 나오지 않은 적까지 포함한 남은 적 수 */
  get remaining() {
    const w = this.world;
    const boss = this.isBossWave && (w.boss.active || this.pending > 0) && w.boss.state !== 'dying' ? 1 : 0;
    return this.pending - (this.isBossWave && this.pending > 0 ? 1 : 0) + w.enemies.list.length + boss;
  }

  beginWave(n, delay = F.waveDelay) {
    this.wave = n;
    this.t = -delay;
    this.index = 0;
    this.offer = null;
    this.world.phase = 'wave';
    if (this.isBossWave) {
      this.squads = [];
      this.pending = 1;
    } else {
      this.squads = CONFIG.waves[n - 1];
      this.pending = this.squads.reduce(
        (sum, s) => sum + TYPE_KEY.reduce((k, key) => k + (s[key] || 0), 0),
        0,
      );
    }
    this.world.emit('waveStart', { wave: n, total: TOTAL_WAVES, boss: this.isBossWave });
  }

  update(dt) {
    const w = this.world;
    if (w.phase === 'rest') {
      this.restT -= dt;
      if (this.restT <= 0) {
        this.offer = rollUpgrades(w, w.rng);
        w.phase = 'upgrade';
        w.emit('offer', { choices: this.offer, wave: this.wave });
      }
      return;
    }
    if (w.phase !== 'wave') return;

    this.t += dt;
    if (this.isBossWave) {
      if (this.pending && this.t >= 0) {
        this.pending = 0;
        const gate = this.pickGate(0);
        w.boss.start(gate);
        w.emit('gate', { gate: gate.id });
      }
      return; // 승리는 보스 쪽에서 알립니다.
    }

    const next = this.squads[this.index];
    if (next) {
      const alive = w.enemies.list.length;
      // 다 정리했는데 멍하니 기다리는 시간이 없도록 다음 편대를 앞당깁니다.
      if (this.index > 0 && alive <= 1 && this.t < next.t - 0.35) this.t = next.t - 0.35;
      if (this.t >= next.t) {
        this.spawnSquad(next);
        this.index++;
      }
      return;
    }

    if (w.enemies.list.length === 0) {
      const bonus = F.clearBonus * this.wave;
      w.addScore(bonus);
      w.phase = 'rest';
      this.restT = F.rest;
      w.bullets.removeKind(true);
      w.emit('waveClear', { wave: this.wave, bonus });
    }
  }

  spawnSquad(squad) {
    for (let type = 0; type < TYPE_KEY.length; type++) {
      const count = squad[TYPE_KEY[type]] || 0;
      if (!count) continue;
      const groups = Math.min(squad.gates || 1, count);
      const used = [];
      for (let g = 0; g < groups; g++) {
        const size = Math.floor(count / groups) + (g < count % groups ? 1 : 0);
        const gate = this.pickGate(-1, used);
        used.push(gate.id);
        this.spawnGroup(type, size, gate);
      }
    }
  }

  spawnGroup(type, count, gate) {
    const w = this.world;
    const gap = type === TYPE.SPLITTER ? 2 : 1.45;
    for (let i = 0; i < count; i++) {
      const lane = (i - (count - 1) / 2) * gap;
      // 화살촉 대형: 가운데가 앞서고 바깥이 뒤따릅니다.
      const back = Math.abs(i - (count - 1) / 2) * 0.9 + w.rng.range(0, 0.4);
      const x = gate.x - gate.nx * back + gate.nz * lane;
      const z = gate.z - gate.nz * back + gate.nx * lane;
      const e = w.enemies.spawn(type, x, z);
      if (e) {
        e.vx = gate.nx * 4;
        e.vz = gate.nz * 4;
      }
      this.pending--;
    }
    w.emit('gate', { gate: gate.id });
  }

  /** 지금 화면에 보이지 않는 문을 고릅니다. 같은 편대가 쓴 문(used)과 직전에 쓴 문은 가능하면 피합니다. */
  pickGate(prefer = -1, used = []) {
    const w = this.world;
    const hidden = GATES.filter((g) => !w.view.contains(g.x, g.z, -0.1));
    // 네 곳이 모두 보이는 일은 없지만, 만약을 위해 가장 먼 문을 씁니다.
    let list = hidden.length ? hidden : [GATES.slice().sort((a, b) => dist2(b, w.player) - dist2(a, w.player))[0]];
    const want = list.find((g) => g.id === prefer);
    const fresh = list.filter((g) => !used.includes(g.id));
    if (fresh.length) list = fresh;
    if (list.length > 1) list = list.filter((g) => g.id !== this.lastGate);
    const gate = want || w.rng.pick(list);
    this.lastGate = gate.id;
    return gate;
  }
}

const dist2 = (g, p) => (g.x - p.x) ** 2 + (g.z - p.z) ** 2;
