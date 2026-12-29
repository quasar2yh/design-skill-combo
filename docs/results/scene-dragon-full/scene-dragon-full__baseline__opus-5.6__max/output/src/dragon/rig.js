// 용의 휴식 자세(rest pose) 뼈대. 굽기 도구(tools/)와 런타임이 함께 쓴다.
// 좌표계: +Z 머리 방향, +Y 위, +X 용의 왼쪽. 단위는 미터.

const bones = [];
const index = {};

function add(name, parent, x, y, z) {
  index[name] = bones.length;
  bones.push({ name, parent: parent === null ? -1 : index[parent], pos: [x, y, z] });
}

add('pelvis', null, 0, 0, -3.4);
add('spine1', 'pelvis', 0, 0, -1.8);
add('spine2', 'spine1', 0, 0, -0.2);
add('spine3', 'spine2', 0, 0, 1.4);
add('chest', 'spine3', 0, 0, 2.9);

export const NECK_N = 9;
export const NECK_Z = [4.2, 5.1, 6.0, 6.9, 7.8, 8.7, 9.6, 10.5, 11.3];
for (let i = 0; i < NECK_N; i++) add('neck' + i, i ? 'neck' + (i - 1) : 'chest', 0, 0, NECK_Z[i]);

export const HEAD_Z = 12.1;
add('head', 'neck8', 0, 0, HEAD_Z);
add('jaw', 'head', 0, -0.3, HEAD_Z + 0.42);

export const TAIL_N = 14;
export const TAIL_Z = [];
for (let i = 0; i < TAIL_N; i++) {
  TAIL_Z.push(-4.6 - 1.15 * i);
  add('tail' + i, i ? 'tail' + (i - 1) : 'pelvis', 0, 0, TAIL_Z[i]);
}

export const LEGS = {
  front: { hip: [1.2, -0.65, 2.95], knee: [1.72, -2.05, 2.05], ankle: [1.62, -3.4, 2.85], toe: [1.62, -3.95, 3.35] },
  hind: { hip: [1.02, -0.35, -3.55], knee: [1.72, -1.75, -2.35], ankle: [1.55, -3.05, -3.85], toe: [1.55, -3.9, -3.3] },
};

export const WING = {
  root: [0.85, 1.0, 2.35],
  elbow: [3.95, 1.95, 0.85],
  wrist: [7.85, 2.2, 3.75],
};

for (const [s, sx] of [['l', 1], ['r', -1]]) {
  const m = (p) => [p[0] * sx, p[1], p[2]];
  add(s + 'f_upper', 'chest', ...m(LEGS.front.hip));
  add(s + 'f_lower', s + 'f_upper', ...m(LEGS.front.knee));
  add(s + 'f_foot', s + 'f_lower', ...m(LEGS.front.ankle));
  add(s + 'h_upper', 'pelvis', ...m(LEGS.hind.hip));
  add(s + 'h_lower', s + 'h_upper', ...m(LEGS.hind.knee));
  add(s + 'h_foot', s + 'h_lower', ...m(LEGS.hind.ankle));
  add(s + 'w_hum', 'chest', ...m(WING.root));
  add(s + 'w_fore', s + 'w_hum', ...m(WING.elbow));
  add(s + 'w_hand', s + 'w_fore', ...m(WING.wrist));
}

export const BONES = bones;
export const BONE = index;

// 등뼈 사슬: 꼬리 끝에서 머리까지 z가 커지는 순서
export const SPINE_CHAIN = [
  ...Array.from({ length: TAIL_N }, (_, i) => 'tail' + (TAIL_N - 1 - i)),
  'pelvis', 'spine1', 'spine2', 'spine3', 'chest',
  ...Array.from({ length: NECK_N }, (_, i) => 'neck' + i),
  'head',
];

// 몸통 단면표 [z, 중심 y, 가로 반지름, 위 반지름, 아래 반지름]
export const BODY_PROFILE = [
  [-21.3, 0.0, 0.02, 0.02, 0.02],
  [-20.2, 0.0, 0.07, 0.08, 0.07],
  [-18.0, 0.0, 0.15, 0.17, 0.14],
  [-15.0, 0.0, 0.27, 0.31, 0.25],
  [-12.0, 0.0, 0.41, 0.46, 0.39],
  [-9.0, 0.0, 0.59, 0.64, 0.57],
  [-7.0, 0.0, 0.77, 0.81, 0.77],
  [-5.5, 0.0, 0.94, 0.97, 0.98],
  [-4.0, 0.0, 1.08, 1.1, 1.13],
  [-2.6, 0.0, 1.04, 1.1, 1.08],
  [-1.2, 0.0, 1.1, 1.13, 1.2],
  [0.4, 0.0, 1.34, 1.28, 1.6],
  [1.9, 0.0, 1.5, 1.4, 1.95],
  [3.2, 0.0, 1.4, 1.36, 1.88],
  [4.3, 0.0, 1.12, 1.18, 1.42],
  [5.4, 0.0, 0.92, 1.0, 1.1],
  [7.0, 0.0, 0.77, 0.86, 0.88],
  [9.0, 0.0, 0.65, 0.74, 0.72],
  [11.0, 0.0, 0.56, 0.65, 0.61],
  [12.2, 0.0, 0.52, 0.6, 0.56],
  [13.2, 0.0, 0.4, 0.42, 0.42],
];

function makeSampler(table) {
  const n = table.length;
  // 단조 3차 보간(Fritsch-Carlson)으로 울퉁불퉁한 넘침을 막는다
  const cols = table[0].length - 1;
  const zs = table.map((r) => r[0]);
  const m = [];
  for (let c = 0; c < cols; c++) {
    const y = table.map((r) => r[c + 1]);
    const d = [], t = new Array(n);
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (zs[i + 1] - zs[i]));
    t[0] = d[0]; t[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { t[i] = t[i + 1] = 0; continue; }
      const a = t[i] / d[i], b = t[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * d[i]; t[i + 1] = k * b * d[i]; }
    }
    m.push({ y, t });
  }
  return (z, out) => {
    let i = 0;
    if (z <= zs[0]) z = zs[0];
    if (z >= zs[n - 1]) z = zs[n - 1];
    while (i < n - 2 && z > zs[i + 1]) i++;
    const h = zs[i + 1] - zs[i], u = (z - zs[i]) / h, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    for (let c = 0; c < cols; c++) {
      const { y, t } = m[c];
      out[c] = h00 * y[i] + h10 * h * t[i] + h01 * y[i + 1] + h11 * h * t[i + 1];
    }
    return out;
  };
}

export { makeSampler };
export const sampleBody = makeSampler(BODY_PROFILE);
