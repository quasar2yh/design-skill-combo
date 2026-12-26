// 스테이지 데이터 (순수 데이터 빌더 — three.js / cannon-es에 의존하지 않음)
// 좌표계: 투석기는 원점(0,0,0)에 있고 -Z 방향을 향한다. 단위는 미터.

function newLevel(meta) {
  return { blocks: [], statics: [], flag: null, ...meta };
}

// 벽돌 쌓기식 사각 탑. 각 층은 4개의 블록이 속이 빈 사각형을 이루며 층마다 엇갈린다.
function tower(L, o) {
  const {
    x = 0, z = 0, y0 = 0, W = 3, layers = 7, h = 0.8, t = 0.6,
    type = 'stone', woodTop = 0, top = 'flag',
  } = o;
  for (let i = 0; i < layers; i++) {
    const y = y0 + h / 2 + i * h;
    const ty = i >= layers - woodTop ? 'wood' : type;
    const d = (W - t) / 2;
    if (i % 2 === 0) {
      L.blocks.push({ size: [W, h, t], pos: [x, y, z - d], type: ty });
      L.blocks.push({ size: [W, h, t], pos: [x, y, z + d], type: ty });
      L.blocks.push({ size: [t, h, W - 2 * t], pos: [x - d, y, z], type: ty });
      L.blocks.push({ size: [t, h, W - 2 * t], pos: [x + d, y, z], type: ty });
    } else {
      L.blocks.push({ size: [t, h, W], pos: [x - d, y, z], type: ty });
      L.blocks.push({ size: [t, h, W], pos: [x + d, y, z], type: ty });
      L.blocks.push({ size: [W - 2 * t, h, t], pos: [x, y, z - d], type: ty });
      L.blocks.push({ size: [W - 2 * t, h, t], pos: [x, y, z + d], type: ty });
    }
  }
  const topY = y0 + layers * h;
  const slabH = 0.3;
  L.blocks.push({ size: [W + 0.2, slabH, W + 0.2], pos: [x, topY + slabH / 2, z], type: 'wood', roof: true });
  const deckY = topY + slabH;
  if (top === 'flag' || top === 'merlon') {
    const m = 0.55;
    const e = (W + 0.2) / 2 - m / 2;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      L.blocks.push({ size: [m, m, m], pos: [x + sx * e, deckY + m / 2, z + sz * e], type: 'stone' });
    }
  }
  if (top === 'flag') {
    L.flag = { pos: [x, deckY, z] };
  }
  return deckY;
}

// 엇갈려 쌓은 성벽
function wall(L, o) {
  const { x0, x1, z, y0 = 0, rows = 2, h = 0.8, d = 1.0, bw = 2.0, type = 'stone' } = o;
  const len = x1 - x0;
  for (let r = 0; r < rows; r++) {
    const y = y0 + h / 2 + r * h;
    const offset = r % 2 === 0 ? 0 : bw / 2;
    let cx = x0;
    const pieces = [];
    if (offset > 0) pieces.push(offset);
    let remain = len - offset;
    while (remain > 0.01) {
      const w = Math.min(bw, remain);
      pieces.push(w);
      remain -= w;
    }
    for (const w of pieces) {
      L.blocks.push({ size: [w - 0.02, h, d], pos: [cx + w / 2, y, z], type });
      cx += w;
    }
  }
  return y0 + rows * h;
}

// 나무 울타리(말뚝)
function palisade(L, o) {
  const { x0, x1, z, y0 = 0, hgt = 2.2, step = 0.75 } = o;
  for (let x = x0; x <= x1 + 1e-6; x += step) {
    L.blocks.push({ size: [0.5, hgt, 0.5], pos: [x, y0 + hgt / 2, z], type: 'wood' });
  }
}

export function buildLevels() {
  const levels = [];

  // 1 — 첫 공성
  {
    const L = newLevel({
      name: '첫 공성',
      desc: '외로운 감시탑입니다. 탑을 맞혀 깃발을 땅에 떨어뜨리세요.',
      stones: 3, wind: { mode: 'none' }, preview: 2.4,
      focus: [0, 3, -36],
    });
    tower(L, { x: 0, z: -36, layers: 7 });
    levels.push(L);
  }

  // 2 — 성벽 너머
  {
    const L = newLevel({
      name: '성벽 너머',
      desc: '낮은 성벽이 탑을 지킵니다. 각도를 높여 성벽을 넘기세요.',
      stones: 3, wind: { mode: 'none' }, preview: 1.6,
      focus: [0, 3.5, -40],
    });
    wall(L, { x0: -7, x1: 7, z: -33, rows: 3 });
    tower(L, { x: 0, z: -43, layers: 9 });
    levels.push(L);
  }

  // 3 — 쌍둥이 탑
  {
    const L = newLevel({
      name: '쌍둥이 탑',
      desc: '깃발은 왼쪽 탑에만 있습니다. 나무 다리로 이어진 두 탑을 노리세요.',
      stones: 3, wind: { mode: 'none' }, preview: 1.3,
      focus: [-2, 3.5, -44],
    });
    const yL = tower(L, { x: -6, z: -45, layers: 8 });
    tower(L, { x: 6, z: -45, layers: 8, top: 'none' });
    // 두 탑을 잇는 나무 다리 (오른쪽 탑 꼭대기와 왼쪽 탑 꼭대기를 가로지름)
    L.blocks.push({ size: [10.8, 0.3, 1.2], pos: [0, yL + 0.15, -45], type: 'wood' });
    palisade(L, { x0: -9, x1: 9, z: -38, hgt: 1.8, step: 1.5 });
    levels.push(L);
  }

  // 4 — 언덕 위의 성채
  {
    const L = newLevel({
      name: '언덕 위의 성채',
      desc: '바위 언덕 위의 탑입니다. 바람이 돌을 밀어내니 조심하세요.',
      stones: 4, wind: { mode: 'fixed', x: -2.6 }, preview: 1.0,
      focus: [4, 5, -50],
    });
    const hillH = 3;
    L.statics.push({ size: [7, hillH, 7], pos: [4, hillH / 2, -50], kind: 'rock' });
    L.statics.push({ size: [9, 1.4, 9], pos: [4, 0.7, -50], kind: 'rock' });
    tower(L, { x: 4, z: -50, y0: hillH, layers: 7, woodTop: 3 });
    palisade(L, { x0: -2, x1: 10, z: -42, hgt: 2.4 });
    levels.push(L);
  }

  // 5 — 왕의 성채
  {
    const L = newLevel({
      name: '왕의 성채',
      desc: '마지막 성채입니다. 거대한 본성과 성벽, 그리고 매번 바뀌는 바람!',
      stones: 4, wind: { mode: 'random', max: 3.2 }, preview: 0.8,
      focus: [0, 4.5, -52],
    });
    wall(L, { x0: -5.5, x1: 5.5, z: -47, rows: 3 });
    tower(L, { x: -7.5, z: -47, layers: 6, W: 3, top: 'merlon' });
    tower(L, { x: 7.5, z: -47, layers: 6, W: 3, top: 'merlon' });
    tower(L, { x: 0, z: -56, layers: 11, W: 4, t: 0.7 });
    levels.push(L);
  }

  return levels;
}
