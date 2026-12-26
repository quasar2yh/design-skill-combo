// 스테이지 정의. 좌표: 투석기는 원점, 요새는 -Z 방향. 땅 윗면 y = 0.
// 블록: { m: 재질, s: [가로 x, 높이 y,깊이 z], p: [중심 x, y, z], flag?, plank? }

const GAP = 0.004; // 쌓을 때 미세한 틈 (초기 관통 방지)

function stackBox(list, m, w, h, d, x, y0, z, extra) {
  list.push({ m, s: [w, h, d], p: [x, y0 + h / 2 + GAP, z], ...(extra || {}) });
  return y0 + h + GAP;
}

// ───────────────────────── 1 · 나무 망루 ─────────────────────────
function stage1() {
  const b = [];
  const zc = -26;
  const px = 0.95, pz = 0.95;
  // 1층 기둥
  let y = 0;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stackBox(b, 'wood', 0.3, 2.2, 0.3, sx * px, y, zc + sz * pz);
  y += 2.2 + GAP;
  // 들보 (x 방향)
  for (const sz of [-1, 1]) stackBox(b, 'wood', 2.3, 0.25, 0.32, 0, y, zc + sz * pz);
  y += 0.25 + GAP;
  // 바닥 널 (z 방향)
  for (const x of [-0.84, -0.28, 0.28, 0.84]) stackBox(b, 'wood', 0.54, 0.14, 2.3, x, y, zc);
  y += 0.14 + GAP;
  // 난간
  for (const sx of [-1, 1]) stackBox(b, 'wood', 0.12, 0.5, 1.5, sx * 1.05, y, zc);
  // 2층 기둥
  const px2 = 0.8, pz2 = 0.8;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stackBox(b, 'wood', 0.26, 1.7, 0.26, sx * px2, y, zc + sz * pz2);
  y += 1.7 + GAP;
  for (const sz of [-1, 1]) stackBox(b, 'wood', 2.0, 0.22, 0.28, 0, y, zc + sz * pz2);
  y += 0.22 + GAP;
  for (const x of [-0.7, 0, 0.7]) stackBox(b, 'wood', 0.66, 0.14, 2.0, x, y, zc);
  y += 0.14 + GAP;
  // 꼭대기 초소: 작은 기둥 2개 + 지붕판 + 깃발 상자
  for (const sx of [-1, 1]) stackBox(b, 'wood', 0.24, 0.9, 0.24, sx * 0.55, y, zc);
  y += 0.9 + GAP;
  y = stackBox(b, 'wood', 1.6, 0.14, 1.1, 0, y, zc);
  stackBox(b, 'wood', 0.6, 0.6, 0.6, 0, y, zc, { flag: true });
  // 옆에 쌓인 상자 (점수용 잔재)
  stackBox(b, 'wood', 0.8, 0.8, 0.8, 2.6, 0, zc + 0.6);
  let yc = stackBox(b, 'wood', 0.8, 0.8, 0.8, 2.6, 0, zc - 0.4);
  stackBox(b, 'wood', 0.7, 0.7, 0.7, 2.6, yc, zc + 0.1);
  stackBox(b, 'wood', 0.8, 0.8, 0.8, -2.5, 0, zc - 0.2);
  return b;
}

// ─────────────────────── 2 · 돌벽 뒤 수정탑 ───────────────────────
function glassTower(b, xc, zc, tiers) {
  let y = stackBox(b, 'stone', 1.7, 0.3, 1.7, xc, 0, zc);
  for (let t = 0; t < tiers; t++) {
    const h = 1.35 - t * 0.12;
    // 앞뒤 유리판 (플레이어에게 넓은 면이 보이도록)
    for (const sz of [-1, 1]) stackBox(b, 'glass', 1.4, h, 0.16, xc, y, zc + sz * 0.6);
    y += h + GAP;
    y = stackBox(b, 'stone', 1.6 - t * 0.12, 0.24, 1.6 - t * 0.12, xc, y, zc);
  }
  // 꼭대기 수정 첨탑 + 깃발 머릿돌
  y = stackBox(b, 'glass', 0.34, 0.8, 0.34, xc, y, zc);
  stackBox(b, 'stone', 0.62, 0.62, 0.62, xc, y, zc, { flag: true });
}

function stage2() {
  const b = [];
  // 낮은 돌벽 (3단, 엇갈려 쌓기)
  const zw = -24;
  const bw = 1.2, bh = 0.72, bd = 0.8;
  let y = 0;
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) stackBox(b, 'stone', bw - 0.01, bh, bd, x, y, zw);
  y += bh + GAP;
  for (const x of [-1.8, -0.6, 0.6, 1.8]) stackBox(b, 'stone', bw - 0.01, bh, bd, x, y, zw);
  for (const sx of [-1, 1]) stackBox(b, 'stone', 0.59, bh, bd, sx * 2.705, y, zw);
  y += bh + GAP;
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) stackBox(b, 'stone', bw - 0.01, bh * 0.8, bd, x, y, zw);
  // 벽 뒤의 수정탑 두 개
  glassTower(b, -1.5, -28.8, 3);
  glassTower(b, 1.5, -28.8, 3);
  // 탑 사이 유리 결정 장식
  stackBox(b, 'glass', 0.5, 0.9, 0.5, 0, 0, -30.2);
  return b;
}

// ─────────────────────── 3 · 출렁다리 요새 ───────────────────────
export const CANYON = { near: -21, far: -35, floor: -12 };

export const BRIDGE_W = 5.2;

function stage3() {
  const b = [];
  // 다리 널판 (협곡을 가로지름, 밧줄에 매달린 고정 상태로 시작)
  const n = 14;
  const depth = (CANYON.near - CANYON.far) / n; // 1.0
  for (let i = 0; i < n; i++) {
    const z = CANYON.near - depth * (i + 0.5);
    b.push({ m: 'wood', s: [BRIDGE_W, 0.25, depth - 0.02], p: [0, -0.125, z], plank: true });
  }
  // 앞 돌벽 (아래 칸은 돌, 위 칸 가운데는 수정 창)
  const zw = -26.0;
  for (const x of [-1.5, -0.5, 0.5, 1.5]) stackBox(b, 'stone', 0.98, 0.8, 0.7, x, 0, zw);
  const y2 = 0.8 + GAP;
  for (const x of [-1.5, 1.5]) stackBox(b, 'stone', 0.98, 0.8, 0.7, x, y2, zw);
  for (const x of [-0.5, 0.5]) stackBox(b, 'glass', 0.98, 0.8, 0.3, x, y2, zw);
  // 나무 홀: 기둥 4개 + 뒷벽 + 옆 수정 창
  const zf = -27.0, zb = -30.4, zm = (zf + zb) / 2;
  for (const sx of [-1, 1]) for (const z of [zf, zb]) stackBox(b, 'wood', 0.36, 1.8, 0.36, sx * 1.6, 0, z);
  stackBox(b, 'stone', 1.0, 1.8, 1.0, 0, 0, zm);               // 가운데 돌기둥
  stackBox(b, 'wood', 2.8, 1.8, 0.2, 0, 0, zb);                // 뒷벽
  for (const sx of [-1, 1]) stackBox(b, 'glass', 0.14, 1.3, 2.9, sx * 1.6, 0, zm); // 옆 수정 창
  let y1 = 1.8 + GAP;
  // 2층 바닥 (두 장의 긴 널)
  for (const sx of [-1, 1]) stackBox(b, 'wood', 1.95, 0.22, 3.9, sx * 0.99, y1, zm);
  y1 += 0.22 + GAP;
  // 가운데 돌 성채 + 깃발
  let yk = stackBox(b, 'stone', 1.0, 0.9, 1.0, 0, y1, zm);
  stackBox(b, 'stone', 0.7, 0.7, 0.7, 0, yk, zm, { flag: true });
  // 왼쪽 나무 망대 + 깃발
  for (const z of [zm - 0.55, zm + 0.55]) stackBox(b, 'wood', 0.26, 1.1, 0.26, -1.4, y1, z);
  let yl = y1 + 1.1 + GAP;
  yl = stackBox(b, 'wood', 0.8, 0.14, 1.5, -1.4, yl, zm);
  stackBox(b, 'wood', 0.6, 0.6, 0.6, -1.4, yl, zm, { flag: true });
  // 오른쪽 수정 첨탑 + 깃발
  let yr = stackBox(b, 'glass', 0.42, 1.0, 0.42, 1.4, y1, zm);
  stackBox(b, 'stone', 0.55, 0.55, 0.55, 1.4, yr, zm, { flag: true });
  return b;
}

export const STAGES = [
  {
    id: 1,
    name: '나무 망루',
    desc: '나무로만 지은 망루 하나. 팔을 끌어 당겼다 놓는 감각을 익혀 보세요.',
    terrain: 'plain',
    stones: { normal: 4, explosive: 0, split: 0 },
    stars: [0, 4000, 5000],
    focus: [0, 3, -26],
    build: stage1,
  },
  {
    id: 2,
    name: '돌벽 뒤 수정탑',
    desc: '낮은 돌벽이 수정탑의 아랫부분을 가립니다. 위를 노리거나 공중에서 터뜨리세요.',
    terrain: 'plain',
    stones: { normal: 2, explosive: 2, split: 0 },
    stars: [0, 3800, 5000],
    focus: [0, 3, -27],
    build: stage2,
  },
  {
    id: 3,
    name: '출렁다리 요새',
    desc: '협곡을 잇는 다리 위의 요새. 요새가 아니라 무엇이 요새를 받치고 있는지 보세요.',
    terrain: 'canyon',
    stones: { normal: 2, explosive: 1, split: 2 },
    stars: [0, 4800, 6000],
    focus: [0, 1.5, -28],
    build: stage3,
  },
];
