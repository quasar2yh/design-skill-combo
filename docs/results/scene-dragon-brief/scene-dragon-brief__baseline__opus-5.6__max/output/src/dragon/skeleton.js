// 용의 기본(바인드) 자세 골격. 단위는 미터, 앞 = +Z, 위 = +Y, 용의 왼쪽 = +X.
// 모델링 도구(tools/)와 런타임(src/)이 같은 정의를 공유한다.

const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const NECK_BONES = 10;
export const TAIL_BONES = 14;

export const REST = {
  spine: [[0, 5.5, -4.2], [0, 5.75, -1.7], [0, 5.95, 0.4], [0, 6.0, 2.4], [0, 6.15, 4.3]],
  headBase: [0, 6.95, 14.0],
  headTip: [0, 6.95, 18.3],
  jawPivot: [0, 6.68, 14.85],
  jawTip: [0, 6.6, 18.0],
  tailRoot: [0, 5.5, -4.2],
  tailTip: [0, 5.5, -23.2],
  arm: {
    joints: [[1.45, 5.0, 3.0], [1.95, 3.1, 2.0], [1.95, 1.05, 2.9], [1.95, 0.42, 3.5], [1.95, 0.2, 4.7]],
  },
  leg: {
    joints: [[1.3, 5.0, -3.3], [2.05, 3.2, -1.9], [2.05, 1.6, -4.0], [2.05, 0.42, -3.35], [2.05, 0.2, -2.05]],
  },
  wing: {
    shoulder: [1.2, 6.95, 2.2],
    elbow: [6.1, 7.45, 0.2],
    wrist: [12.2, 7.45, 3.3],
    // 손가락: 손목에서의 평면 각도(+X 기준, 뒤쪽이 +), 길이, 마디마다 더 꺾이는 각도
    fingers: [
      { aft: -8, len: 12.6, bend: 6 },
      { aft: 30, len: 13.4, bend: 6 },
      { aft: 62, len: 12.4, bend: 5 },
      { aft: 92, len: 11.4, bend: 3 },
    ],
    split: [0.4, 0.33, 0.27],
  },
};

const D2R = Math.PI / 180;

export function fingerJoints(f) {
  const { wrist, split } = REST.wing;
  const pts = [wrist.slice()];
  let a = f.aft * D2R;
  let p = wrist;
  for (let i = 0; i < 3; i++) {
    const L = f.len * split[i];
    p = [p[0] + Math.cos(a) * L, p[1], p[2] - Math.sin(a) * L];
    pts.push(p);
    a += f.bend * D2R;
  }
  return pts;
}

export const BONES = [];
export const BONE = {};
function add(name, head, tail, up) {
  BONE[name] = BONES.length;
  BONES.push({ name, head, tail, up });
}

const S = REST.spine;
add('pelvis', S[0], S[1], [0, 1, 0]);
add('spine1', S[1], S[2], [0, 1, 0]);
add('spine2', S[2], S[3], [0, 1, 0]);
add('chest', S[3], S[4], [0, 1, 0]);
for (let i = 0; i < NECK_BONES; i++) {
  add(`neck${i}`, lerp3(S[4], REST.headBase, i / NECK_BONES), lerp3(S[4], REST.headBase, (i + 1) / NECK_BONES), [0, 1, 0]);
}
add('head', REST.headBase, REST.headTip, [0, 1, 0]);
add('jaw', REST.jawPivot, REST.jawTip, [0, 1, 0]);
for (let i = 0; i < TAIL_BONES; i++) {
  add(`tail${i}`, lerp3(REST.tailRoot, REST.tailTip, i / TAIL_BONES), lerp3(REST.tailRoot, REST.tailTip, (i + 1) / TAIL_BONES), [0, 1, 0]);
}
for (const side of ['L', 'R']) {
  const m = (p) => (side === 'L' ? p : [-p[0], p[1], p[2]]);
  const A = REST.arm.joints.map(m);
  add(`arm${side}0`, A[0], A[1], [0, 0, 1]);
  add(`arm${side}1`, A[1], A[2], [0, 0, 1]);
  add(`arm${side}2`, A[2], A[3], [0, 0, 1]);
  add(`arm${side}3`, A[3], A[4], [0, 1, 0]);
  const G = REST.leg.joints.map(m);
  add(`leg${side}0`, G[0], G[1], [0, 0, 1]);
  add(`leg${side}1`, G[1], G[2], [0, 0, 1]);
  add(`leg${side}2`, G[2], G[3], [0, 0, 1]);
  add(`leg${side}3`, G[3], G[4], [0, 1, 0]);
  const W = REST.wing;
  add(`wing${side}0`, m(W.shoulder), m(W.elbow), [0, 1, 0]);
  add(`wing${side}1`, m(W.elbow), m(W.wrist), [0, 1, 0]);
  W.fingers.forEach((f, k) => {
    const J = fingerJoints(f).map(m);
    for (let j = 0; j < 3; j++) add(`wing${side}f${k}${j}`, J[j], J[j + 1], [0, 1, 0]);
  });
}

// 좌우 대칭 복제용 뼈 번호 매핑
export const MIRROR = BONES.map((b) => {
  const n = b.name.replace(/^(arm|leg|wing)([LR])/, (_, p, s) => p + (s === 'L' ? 'R' : 'L'));
  return BONE[n];
});

// 척추 축을 따라 이어지는 뼈 사슬(꼬리 끝 → 머리)
export const AXIAL_CHAIN = [
  ...Array.from({ length: TAIL_BONES }, (_, i) => BONE[`tail${TAIL_BONES - 1 - i}`]),
  BONE.pelvis, BONE.spine1, BONE.spine2, BONE.chest,
  ...Array.from({ length: NECK_BONES }, (_, i) => BONE[`neck${i}`]),
  BONE.head,
];
