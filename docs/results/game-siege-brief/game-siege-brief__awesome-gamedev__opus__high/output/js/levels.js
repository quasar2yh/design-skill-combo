// 스테이지 데이터와 성 건축 도우미
// 좌표: 투석기는 원점, 성은 -Z 방향. 단위는 미터.

export const AMMO = {
  stone:   { name: '돌',        radius: 0.45, density: 12, maxSpeed: 34, color: 0x9b958c, key: '1', desc: '기본 탄' },
  boulder: { name: '큰 바위',   radius: 0.75, density: 12, maxSpeed: 27, color: 0x6f6a62, key: '2', desc: '무겁고 느림' },
  pot:     { name: '화약 항아리', radius: 0.45, density: 3.0, maxSpeed: 34, color: 0xa4552c, key: '3', desc: '닿으면 폭발' },
};
export const AMMO_ORDER = ['stone', 'boulder', 'pot'];

const LAYER_H = 0.8;
const WALL_T = 0.55;

// 속이 빈 사각 탑. 층마다 블록 방향이 엇갈려 실제 석조처럼 맞물린다.
function tower(out, cx, cz, layers, W = 2.6, opts = {}) {
  const h = LAYER_H, t = WALL_T;
  const baseY = opts.baseY || 0;
  for (let i = 0; i < layers; i++) {
    const y = baseY + i * h + h / 2;
    const mat = 'stone';
    if (i % 2 === 0) {
      out.push({ kind: 'block', mat, size: [W, h, t], pos: [cx, y, cz + (W / 2 - t / 2)] });
      out.push({ kind: 'block', mat, size: [W, h, t], pos: [cx, y, cz - (W / 2 - t / 2)] });
      out.push({ kind: 'block', mat, size: [t, h, W - 2 * t], pos: [cx + (W / 2 - t / 2), y, cz] });
      out.push({ kind: 'block', mat, size: [t, h, W - 2 * t], pos: [cx - (W / 2 - t / 2), y, cz] });
    } else {
      out.push({ kind: 'block', mat, size: [t, h, W], pos: [cx + (W / 2 - t / 2), y, cz] });
      out.push({ kind: 'block', mat, size: [t, h, W], pos: [cx - (W / 2 - t / 2), y, cz] });
      out.push({ kind: 'block', mat, size: [W - 2 * t, h, t], pos: [cx, y, cz + (W / 2 - t / 2)] });
      out.push({ kind: 'block', mat, size: [W - 2 * t, h, t], pos: [cx, y, cz - (W / 2 - t / 2)] });
    }
  }
  const topY = baseY + layers * h;
  const S = W + 0.3;
  out.push({ kind: 'block', mat: 'stone', size: [S, 0.3, S], pos: [cx, topY + 0.15, cz] });
  const m = 0.5, mo = S / 2 - m / 2;
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    out.push({ kind: 'block', mat: 'stone', size: [m, 0.6, m], pos: [cx + dx * mo, topY + 0.3 + 0.3, cz + dz * mo] });
  }
  out.push({ kind: 'flag', pos: [cx, topY + 0.3, cz], color: opts.color || '#b3262b' });
  return topY;
}

// 벽돌을 엇갈려 쌓은 성벽 (x1→x2, z 고정)
function wall(out, x1, x2, cz, layers, opts = {}) {
  const h = 0.7, t = opts.t || 0.7, L = 1.6;
  const len = x2 - x1;
  for (let i = 0; i < layers; i++) {
    const y = i * h + h / 2;
    let x = x1;
    const offset = i % 2 === 1 ? L / 2 : 0;
    if (offset > 0) {
      out.push({ kind: 'block', mat: 'stone', size: [offset, h, t], pos: [x + offset / 2, y, cz] });
      x += offset;
    }
    while (x < x2 - 0.01) {
      const l = Math.min(L, x2 - x);
      out.push({ kind: 'block', mat: 'stone', size: [l, h, t], pos: [x + l / 2, y, cz] });
      x += l;
    }
  }
  if (opts.crenel !== false) {
    const y = layers * h + 0.25;
    for (let x = x1 + 0.3; x < x2 - 0.2; x += 1.1) {
      out.push({ kind: 'block', mat: 'stone', size: [0.55, 0.5, t], pos: [x + 0.25, y, cz] });
    }
  }
  return len;
}

// 나무 망루: 기둥 + 판자를 층층이
function watchtower(out, cx, cz, levels = 2, opts = {}) {
  const W = 2.4, postH = 2.4, post = 0.3, plank = 0.22;
  let y = 0;
  for (let l = 0; l < levels; l++) {
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      out.push({ kind: 'block', mat: 'wood', size: [post, postH, post], pos: [cx + dx * (W / 2 - post / 2), y + postH / 2, cz + dz * (W / 2 - post / 2)] });
    }
    y += postH;
    out.push({ kind: 'block', mat: 'wood', size: [W + 0.4, plank, W + 0.4], pos: [cx, y + plank / 2, cz] });
    y += plank;
  }
  // 난간
  out.push({ kind: 'block', mat: 'wood', size: [W + 0.4, 0.5, 0.15], pos: [cx, y + 0.25, cz + W / 2 + 0.1] });
  out.push({ kind: 'block', mat: 'wood', size: [W + 0.4, 0.5, 0.15], pos: [cx, y + 0.25, cz - W / 2 - 0.1] });
  out.push({ kind: 'flag', pos: [cx, y, cz], color: opts.color || '#1f4fa8' });
  return y;
}

function rampart(out, cx, cz, w, h, d) {
  out.push({ kind: 'static', mat: 'rampart', size: [w, h, d], pos: [cx, h / 2, cz] });
}

export const STAGES = [
  {
    name: '첫 공성',
    hint: '탑 꼭대기의 깃발을 땅에 떨어뜨리세요. 점선은 궤적의 앞부분만 보여 줍니다.',
    ammo: { stone: 3 },
    par: 1,
    wind: 0,
    preview: 0.62,
    aim: { yaw: 0, pitch: 40, power: 47 },
    build(out) {
      tower(out, 0, -40, 7, 2.6);
      wall(out, -9, -2.2, -41, 3);
      wall(out, 2.2, 9, -41, 3);
    },
  },
  {
    name: '쌍둥이 탑',
    hint: '깃발이 두 개! 방향(A/D)을 바꿔 양쪽 탑을 모두 노리세요.',
    ammo: { stone: 4 },
    par: 2,
    wind: 0,
    preview: 0.55,
    aim: { yaw: 0, pitch: 42, power: 60 },
    build(out) {
      tower(out, -6.5, -48, 8, 2.6);
      tower(out, 6.5, -48, 8, 2.6, { color: '#c27a12' });
      wall(out, -5.2, 5.2, -48, 4);
    },
  },
  {
    name: '외벽 너머',
    hint: '부서지지 않는 외벽이 탑을 가립니다. 각도(W/S)를 높여 넘겨 보내세요. 큰 바위(2번)는 무겁지만 멀리 못 갑니다.',
    ammo: { stone: 2, boulder: 1 },
    par: 1,
    wind: 0,
    preview: 0.5,
    aim: { yaw: 0, pitch: 45, power: 60 },
    build(out) {
      rampart(out, 0, -36, 22, 4.4, 1.6);
      tower(out, 0, -47, 10, 2.8);
      wall(out, -9, -1.6, -48, 3);
      wall(out, 1.6, 9, -48, 3);
    },
  },
  {
    name: '바람 부는 언덕',
    hint: '바람이 탄을 옆으로 밀어냅니다. 화약 항아리(3번)는 닿는 순간 폭발합니다.',
    ammo: { stone: 3, pot: 1 },
    par: 2,
    wind: -1.2,
    preview: 0.45,
    aim: { yaw: 0, pitch: 42, power: 60 },
    build(out) {
      tower(out, -7, -44, 8, 2.6);
      watchtower(out, 8, -54, 2);
      wall(out, -5.6, 3, -46, 3);
    },
  },
  {
    name: '왕의 성채',
    hint: '마지막 성채입니다. 깃발 세 개, 탄은 여섯 발. 화약 항아리는 아껴 두세요.',
    ammo: { stone: 3, boulder: 2, pot: 1 },
    par: 4,
    wind: 0.6,
    preview: 0.45,
    aim: { yaw: 0, pitch: 45, power: 66 },
    build(out) {
      tower(out, 0, -62, 11, 4.0, { color: '#6a1b9a' });
      tower(out, -10, -53, 7, 2.4);
      tower(out, 10, -53, 7, 2.4);
      wall(out, -8.7, -2.4, -54, 4);
      wall(out, 2.4, 8.7, -54, 4);
      rampart(out, 0, -42, 9, 2.2, 1.4);
    },
  },
];
