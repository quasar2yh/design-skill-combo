// 스테이지 정의 (순수 데이터)
// 좌표: 투석기는 원점, 앞쪽이 -z, 땅은 y=0

function box(list, mat, x, y0, z, w, h, d, extra = {}) {
  // y0 = 바닥면 높이 → 중심 = y0 + h/2
  list.push({ mat, pos: [x, y0 + h / 2, z], size: [w, h, d], ...extra });
  return y0 + h;
}

// ---------- 스테이지 1: 나무 망루 ----------
function stage1() {
  const b = [];
  const cz = -24, cx = 0;
  let y = 0;
  // 1층 기둥
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, 'wood', cx + sx * 0.85, 0, cz + sz * 0.85, 0.4, 1.8, 0.4);
  y = 1.8;
  y = box(b, 'wood', cx, y, cz, 2.5, 0.3, 2.5);
  // 2층 기둥
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, 'wood', cx + sx * 0.8, y, cz + sz * 0.8, 0.36, 1.5, 0.36);
  y += 1.5;
  y = box(b, 'wood', cx, y, cz, 2.3, 0.28, 2.3);
  // 3층 망대
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, 'wood', cx + sx * 0.6, y, cz + sz * 0.6, 0.3, 1.0, 0.3);
  y += 1.0;
  y = box(b, 'wood', cx, y, cz, 1.8, 0.25, 1.8);
  box(b, 'wood', cx, y, cz, 0.7, 0.7, 0.7, { flag: true });

  // 옆 창고 (작은 상자 탑)
  const sx = 4.2, sz = -26;
  let yy = 0;
  yy = box(b, 'wood', sx, yy, sz, 1.4, 0.9, 1.4);
  yy = box(b, 'wood', sx, yy, sz, 1.1, 0.9, 1.1);
  box(b, 'wood', sx, yy, sz, 0.8, 0.8, 0.8, { flag: true });
  // 울타리
  for (let i = 0; i < 4; i++) box(b, 'wood', -4.0, 0, -21 - i * 1.3, 0.25, 1.0, 0.25);
  box(b, 'wood', -4.0, 1.0, -22.95, 0.3, 0.2, 4.4);

  return {
    id: 1, name: '나무 망루', desc: '나무로만 지은 망루. 기둥을 노려 무너뜨려 보세요.',
    terrain: { type: 'plain' },
    catapult: { x: 0, y: 0, z: 0 },
    focus: [1.5, 2.5, -24],
    stones: { normal: 4, explosive: 0, split: 0 },
    stars: [0, 2800, 3500],
    blocks: b,
    hint: '투석기를 끌어 당겼다 놓으세요. 아래로 많이 끌수록 멀리 날아갑니다.',
  };
}

// ---------- 스테이지 2: 돌벽 뒤 수정탑 ----------
function stage2() {
  const b = [];
  // 낮은 돌벽
  const wz = -22.5, bw = 1.2, bh = 0.5, bd = 0.7, cols = 7;
  const half = (cols * bw) / 2;
  for (let r = 0; r < 5; r++) {
    const y0 = r * bh;
    if (r % 2 === 0) {
      for (let c = 0; c < cols; c++) box(b, 'stone', -half + bw * (c + 0.5), y0, wz, bw - 0.01, bh, bd);
    } else {
      box(b, 'stone', -half + bw * 0.25, y0, wz, bw / 2 - 0.01, bh, bd);
      for (let c = 0; c < cols - 1; c++) box(b, 'stone', -half + bw * (c + 1), y0, wz, bw - 0.01, bh, bd);
      box(b, 'stone', half - bw * 0.25, y0, wz, bw / 2 - 0.01, bh, bd);
    }
  }
  // 수정탑
  const tz = -27, tx = -0.6;
  let y = 0;
  y = box(b, 'stone', tx, 0, tz, 2.4, 0.3, 2.4);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, 'glass', tx + sx * 0.8, y, tz + sz * 0.8, 0.35, 1.6, 0.35);
  y += 1.6;
  y = box(b, 'glass', tx, y, tz, 2.2, 0.25, 2.2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, 'glass', tx + sx * 0.65, y, tz + sz * 0.65, 0.3, 1.4, 0.3);
  y += 1.4;
  y = box(b, 'glass', tx, y, tz, 1.8, 0.22, 1.8);
  box(b, 'glass', tx, y, tz, 0.6, 1.0, 0.6, { flag: true });

  // 수정 첨탑 (오른쪽 뒤)
  const ox = 3.4, oz = -29;
  let yy = 0;
  yy = box(b, 'stone', ox, yy, oz, 1.3, 0.4, 1.3);
  yy = box(b, 'glass', ox, yy, oz, 0.8, 1.1, 0.8);
  yy = box(b, 'glass', ox, yy, oz, 0.65, 1.0, 0.65);
  box(b, 'glass', ox, yy, oz, 0.5, 0.7, 0.5, { flag: true });

  return {
    id: 2, name: '돌벽 뒤 수정탑', desc: '낮은 돌벽이 수정탑을 가립니다. 벽 너머로 넘겨 보세요.',
    terrain: { type: 'plain' },
    catapult: { x: 0, y: 0, z: 0 },
    focus: [1.0, 2.0, -24],
    stones: { normal: 2, explosive: 2, split: 0 },
    stars: [0, 3800, 4500],
    blocks: b,
    hint: '폭발 돌은 날아가는 중에 클릭하면 터집니다. 위/아래 화살표(W/S)로 발사각을 바꿀 수 있어요.',
  };
}

// ---------- 스테이지 3: 출렁다리 요새 ----------
function stage3() {
  const b = [];
  const nearEdge = -17, farEdge = -33;
  const cz = -25;
  // 다리 위 요새 (다리 윗면 y=0)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, 'wood', sx * 1.25, 0, cz + sz * 1.3, 0.35, 1.5, 0.35);
  // 수정 창
  box(b, 'glass', 0, 0, cz + 1.3, 2.0, 1.5, 0.2);
  box(b, 'glass', 0, 0, cz - 1.3, 2.0, 1.5, 0.2);
  let y = 1.5;
  y = box(b, 'wood', 0, y, cz, 3.1, 0.3, 3.3);
  // 돌 망루 (깃발 1)
  let ys = box(b, 'stone', -0.75, y, cz, 1.0, 0.9, 1.0);
  box(b, 'stone', -0.75, ys, cz, 0.6, 0.5, 0.6, { flag: true });
  // 수정 기둥 + 나무 지붕 (깃발 2)
  let yg = box(b, 'glass', 0.85, y, cz - 0.4, 0.5, 0.9, 0.5);
  yg = box(b, 'glass', 0.85, yg, cz - 0.4, 0.45, 0.7, 0.45);
  box(b, 'wood', 0.85, yg, cz - 0.4, 0.8, 0.3, 0.8, { flag: true });
  // 성가퀴
  box(b, 'stone', 0.9, y, cz + 1.1, 0.5, 0.45, 0.5);
  box(b, 'wood', -1.2, y, cz + 1.25, 0.45, 0.45, 0.45);

  // 현수 케이블을 붙잡는 나무 탑 (L/R, 가까운 쪽·먼 쪽)
  for (const side of [-1, 1]) {
    const cable = side < 0 ? 'L' : 'R';
    box(b, 'wood', side * 2.55, 0, nearEdge + 0.6, 0.45, 3.4, 0.45, { cable });
    box(b, 'wood', side * 2.55, 0, farEdge - 0.6, 0.45, 3.4, 0.45, { cable });
  }

  // 건너편 초소 (깃발 3)
  const gz = -37;
  let yy = 0;
  for (const sx of [-1, 1]) box(b, 'wood', 2.6 + sx * 0.55, 0, gz, 0.3, 1.6, 0.3);
  yy = 1.6;
  yy = box(b, 'wood', 2.6, yy, gz, 1.5, 0.25, 0.8);
  box(b, 'glass', 2.6, yy, gz, 0.55, 0.8, 0.55, { flag: true });

  return {
    id: 3, name: '출렁다리 요새', desc: '협곡을 잇는 다리 위의 요새. 구조뿐 아니라 다리도 약점입니다.',
    terrain: { type: 'canyon', nearEdge, farEdge, floorY: -13 },
    bridge: { zStart: nearEdge, zEnd: farEdge, planks: 16, width: 4.2, thick: 0.3, cableSag: 2.2 },
    catapult: { x: 0, y: 0, z: 0 },
    focus: [0.5, 1.0, -27],
    stones: { normal: 2, explosive: 1, split: 2 },
    stars: [0, 5800, 7000],
    blocks: b,
    hint: '분열 돌은 날아가는 중 클릭하면 셋으로 갈라집니다. 협곡 아래로 떨어진 깃발도 쓰러진 것으로 칩니다.',
  };
}

export const STAGES = [stage1(), stage2(), stage3()];

// 성능 검증용 스테이지 (주소 끝에 ?stress 를 붙이면 열림): 블록 150개
export function stressStage() {
  const b = [];
  const mats = ['wood', 'stone', 'glass'];
  let k = 0;
  for (let t = 0; t < 6; t++) {
    const cx = -7.5 + (t % 3) * 7.5, cz = -24 - Math.floor(t / 3) * 7;
    let y = 0;
    for (let lv = 0; lv < 5; lv++) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, mats[(k++) % 3], cx + sx * 0.8, y, cz + sz * 0.8, 0.4, 1.2, 0.4);
      y += 1.2;
      y = box(b, mats[(k++) % 3], cx, y, cz, 2.2, 0.25, 2.2, lv === 4 ? {} : {});
    }
    if (b.length < 150) box(b, 'wood', cx, y, cz, 0.6, 0.6, 0.6, { flag: true });
  }
  return {
    id: 99, name: '성능 시험장', desc: '블록 150개 성능 검증용',
    terrain: { type: 'plain' }, catapult: { x: 0, y: 0, z: 0 }, focus: [0, 3, -27],
    stones: { normal: 5, explosive: 5, split: 5 }, stars: [0, 99999, 99999], blocks: b.slice(0, 150),
    hint: '성능 시험용 스테이지입니다.',
  };
}
