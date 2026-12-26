// 스테이지 레이아웃 — three.js / cannon-es 의존성이 없는 순수 데이터 생성기.
// 같은 입력이면 항상 같은 성이 만들어진다(결정적). 좌표계: 투석기 = 원점, 성은 -Z 방향.

const EPS = 0.004; // 단(course) 사이 수직 틈: 시작 시 관통 없이 쌓이도록
const GAP = 0.015; // 가로 이음매 틈

class Builder {
  constructor() {
    this.blocks = [];
    this.flags = [];
  }

  box(x, y, z, sx, sy, sz, kind = 'stone', rotY = 0, extra = null) {
    this.blocks.push({ type: 'box', x, y, z, sx, sy, sz, kind, rotY, ...(extra || {}) });
  }

  cyl(x, y, z, r, h, kind = 'capStone') {
    this.blocks.push({ type: 'cyl', x, y, z, r, sy: h, kind, rotY: 0 });
  }

  flag(x, y, z, color) {
    this.flags.push({ x, y, z, color });
  }

  // 중심선 (x1,z1)→(x2,z2)을 따라 벽돌 한 줄. y = 줄의 바닥 높이.
  row(x1, z1, x2, z2, y, h, t, kind, stagger, target = 1.4) {
    const dx = x2 - x1, dz = z2 - z1;
    const L = Math.hypot(dx, dz);
    const ux = dx / L, uz = dz / L;
    const rot = -Math.atan2(uz, ux);
    const k = Math.max(1, Math.round(L / target));
    const bl = L / k;
    const pieces = stagger && k >= 2 ? [0.5, ...Array(k - 1).fill(1), 0.5] : Array(k).fill(1);
    let s = 0;
    for (const p of pieces) {
      const len = p * bl;
      const c = s + len / 2;
      this.box(x1 + ux * c, y + h / 2, z1 + uz * c, len - GAP, h, t, kind, rot);
      s += len;
    }
  }

  // 속이 빈 사각 성탑. 단마다 모서리 겹침 방향을 바꿔 실제 조적처럼 맞물린다.
  squareTower(cx, cz, o = {}) {
    const { size = 3.6, courses = 9, h = 0.6, t = 0.6, kind = 'stone', cap = 'capStone',
      merlons = true, flag = true, y0 = 0, flagColor = 0xb3202a } = o;
    const hs = size / 2, off = hs - t / 2;
    for (let i = 0; i < courses; i++) {
      const y = y0 + i * (h + EPS);
      if (i % 2 === 0) {
        this.row(cx - hs, cz - off, cx + hs, cz - off, y, h, t, kind, false);
        this.row(cx - hs, cz + off, cx + hs, cz + off, y, h, t, kind, false);
        this.row(cx - off, cz - hs + t, cx - off, cz + hs - t, y, h, t, kind, false);
        this.row(cx + off, cz - hs + t, cx + off, cz + hs - t, y, h, t, kind, false);
      } else {
        this.row(cx - off, cz - hs, cx - off, cz + hs, y, h, t, kind, false);
        this.row(cx + off, cz - hs, cx + off, cz + hs, y, h, t, kind, false);
        this.row(cx - hs + t, cz - off, cx + hs - t, cz - off, y, h, t, kind, false);
        this.row(cx - hs + t, cz + off, cx + hs - t, cz + off, y, h, t, kind, false);
      }
    }
    let top = y0 + courses * (h + EPS);
    const capH = 0.36;
    this.box(cx, top + capH / 2, cz, size + 0.1, capH, size + 0.1, cap);
    top += capH + EPS;
    if (merlons) {
      const m = 0.55, e = hs + 0.05 - m / 2;
      const pts = [[-e, -e], [e, -e], [-e, e], [e, e], [0, -e], [0, e], [-e, 0], [e, 0]];
      for (const [px, pz] of pts) this.box(cx + px, top + m / 2, cz + pz, m, m, m, kind);
    }
    if (flag) this.flag(cx, top, cz, flagColor);
    return top;
  }

  // 원형 성탑: 접선 방향 상자(물리) + 쐐기 모양(시각). 단마다 반 칸씩 엇갈린다.
  roundTower(cx, cz, o = {}) {
    const { r = 1.9, n = 10, courses = 10, h = 0.6, t = 0.65, kind = 'stone', y0 = 0,
      flag = true, flagColor = 0x1f4fa8 } = o;
    const ri = r - t / 2, ro = r + t / 2, tn = Math.tan(Math.PI / n);
    const len = 2 * ri * tn * 0.985;
    const wedge = { ai: ri * tn * 0.985, ao: ro * tn * 0.985 };
    for (let i = 0; i < courses; i++) {
      const y = y0 + i * (h + EPS);
      const phase = (i % 2) * Math.PI / n;
      for (let j = 0; j < n; j++) {
        const a = phase + (j * 2 * Math.PI) / n;
        this.box(cx + r * Math.cos(a), y + h / 2, cz + r * Math.sin(a), len, h, t, kind, -a - Math.PI / 2, { wedge });
      }
    }
    let top = y0 + courses * (h + EPS);
    const capH = 0.36;
    this.cyl(cx, top + capH / 2, cz, ro + 0.05, capH, 'capStone');
    top += capH + EPS;
    const mN = Math.floor(n / 2);
    for (let j = 0; j < mN; j++) {
      const a = (j * 2 * Math.PI) / mN;
      this.box(cx + r * Math.cos(a), top + 0.275, cz + r * Math.sin(a), 0.62, 0.55, t * 0.85, kind, -a - Math.PI / 2);
    }
    if (flag) this.flag(cx, top, cz, flagColor);
    return top;
  }

  // 직선 성벽 (반 장 엇갈림 쌓기) + 총안 흉벽
  wall(x1, z1, x2, z2, o = {}) {
    const { courses = 5, h = 0.6, t = 0.8, kind = 'stone', crenel = true, y0 = 0 } = o;
    for (let i = 0; i < courses; i++) {
      this.row(x1, z1, x2, z2, y0 + i * (h + EPS), h, t, kind, i % 2 === 1);
    }
    if (crenel) {
      const y = y0 + courses * (h + EPS);
      const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      const ux = dx / L, uz = dz / L, rot = -Math.atan2(uz, ux);
      const k = Math.max(1, Math.round(L / 1.2));
      const bl = L / k;
      for (let j = 0; j < k; j += 2) {
        const c = (j + 0.5) * bl;
        this.box(x1 + ux * c, y + 0.25, z1 + uz * c, bl * 0.8, 0.5, t * 0.8, kind, rot);
      }
    }
  }

  // 목조 망루: 기둥 4개 + 판자 바닥을 층층이
  woodTower(cx, cz, o = {}) {
    const { w = 2.4, levels = 3, lh = 1.8, y0 = 0, flagColor = 0xd8a21c } = o;
    let y = y0;
    const p = 0.3, off = w / 2 - p / 2;
    for (let lv = 0; lv < levels; lv++) {
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        this.box(cx + sx * off, y + lh / 2, cz + sz * off, p, lh, p, 'wood');
      }
      y += lh + EPS;
      this.box(cx, y + 0.11, cz, w + 0.3, 0.22, w + 0.3, 'plank');
      y += 0.22 + EPS;
      // 앞뒤 난간판: 열린 골조를 돌이 그냥 통과하지 않도록 맞을 면을 만든다
      const e = (w + 0.3) / 2 - 0.08;
      this.box(cx, y + 0.25, cz - e, w + 0.3, 0.5, 0.16, 'plank');
      this.box(cx, y + 0.25, cz + e, w + 0.3, 0.5, 0.16, 'plank');
    }
    this.flag(cx, y, cz, flagColor);
    return y;
  }
}

export const STAGES = [
  {
    name: '첫 번째 망루',
    desc: '외딴 사각 망루 하나. 조준과 힘 조절을 익혀 보세요.',
    stones: 5,
    wind: [0, 0],
    build(b) {
      b.squareTower(0, -38, { size: 3.2, courses: 11, flagColor: 0xb3202a });
    },
  },
  {
    name: '쌍둥이 탑',
    desc: '성벽으로 이어진 두 원형 탑. 깃발 두 개를 모두 떨어뜨리세요.',
    stones: 6,
    wind: [0, 0],
    build(b) {
      b.roundTower(-5, -46, { r: 1.7, n: 9, courses: 10, flagColor: 0x1f4fa8 });
      b.roundTower(5, -46, { r: 1.7, n: 9, courses: 10, flagColor: 0xb3202a });
      b.wall(-2.95, -46, 2.95, -46, { courses: 5, t: 0.8 });
    },
  },
  {
    name: '성벽 너머',
    desc: '단단한 화강암 성벽 뒤에 높은 탑이 숨어 있습니다. 높이 던지세요. 바람이 붑니다!',
    stones: 5,
    wind: [1.2, 0],
    build(b) {
      b.wall(-9, -44, 9, -44, { courses: 8, t: 1.0, kind: 'heavy' });
      b.squareTower(0, -52, { size: 3.0, courses: 13, t: 0.6, flagColor: 0x7a1fa8 });
    },
  },
  {
    name: '목조 망루',
    desc: '석조 받침 위 나무 망루 세 채. 가볍지만 흩어져 있습니다.',
    stones: 6,
    wind: [-1.0, 0.4],
    build(b) {
      const spots = [[-7.5, -44, 3], [0, -51, 4], [7.5, -46, 3]];
      const colors = [0xd8a21c, 0xb3202a, 0x1f4fa8];
      spots.forEach(([x, z, lv], i) => {
        b.box(x, 0.35, z, 3.2, 0.7, 3.2, 'heavy');
        b.woodTower(x, z, { levels: lv, y0: 0.7 + EPS, flagColor: colors[i] });
      });
    },
  },
  {
    name: '왕의 성채',
    desc: '본성과 두 개의 모서리 탑. 마지막 공성전입니다.',
    stones: 8,
    wind: [0.9, -0.5],
    build(b) {
      b.squareTower(0, -61, { size: 4.2, courses: 9, t: 0.6, flagColor: 0xd8a21c });
      b.roundTower(-8.5, -53, { r: 1.6, n: 8, courses: 9, flagColor: 0xb3202a });
      b.roundTower(8.5, -53, { r: 1.6, n: 8, courses: 9, flagColor: 0x1f4fa8 });
      b.wall(-6.55, -53, 6.55, -53, { courses: 4, t: 0.8 });
    },
  },
];

export function buildStage(stage) {
  const b = new Builder();
  stage.build(b);
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, maxY = 0;
  for (const s of b.blocks) {
    minX = Math.min(minX, s.x); maxX = Math.max(maxX, s.x);
    minZ = Math.min(minZ, s.z); maxZ = Math.max(maxZ, s.z);
    maxY = Math.max(maxY, s.y + s.sy / 2);
  }
  return {
    blocks: b.blocks,
    flags: b.flags,
    center: { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 },
    extent: Math.max(maxX - minX, maxZ - minZ) / 2 + 2,
    height: maxY,
  };
}
