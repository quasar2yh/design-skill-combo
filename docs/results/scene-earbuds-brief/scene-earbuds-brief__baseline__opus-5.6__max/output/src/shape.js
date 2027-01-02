// 제품 치수 (단위: mm). 모델 생성 도구와 런타임이 같은 값을 쓴다.

/** 이어버드 바깥판(플레이트) 외곽. 살짝 달걀형으로 찌그러진 초타원. */
export const PLATE = { A: 10.8, B: 9.9, n: 2.35, egg: 0.06, h: 3.0, p: 2.5, q: 2.0 };

/** 플레이트에 비껴 놓인 자개 달. 결은 이 둘레를 물처럼 돌아 흐른다. */
export const MOON = { r: 1.75, lift: 0.95, x: 3.3, y: -2.1 };

export function plateRho(x, y) {
  const { A, B, n, egg } = PLATE;
  const yy = y * (1 + (egg * x) / A);
  return Math.pow(Math.pow(Math.abs(x / A), n) + Math.pow(Math.abs(yy / B), n), 1 / n);
}

/** 중심에서 각도 th 방향으로 외곽까지의 거리 */
export function plateRadius(th) {
  const c = Math.cos(th);
  const s = Math.sin(th);
  let r = 10;
  for (let i = 0; i < 12; i++) {
    const f = plateRho(r * c, r * s) - 1;
    const d = (plateRho((r + 1e-4) * c, (r + 1e-4) * s) - 1 - f) / 1e-4;
    r -= f / d;
  }
  return r;
}

export function plateZ(x, y) {
  const { h, p, q } = PLATE;
  const r = Math.min(plateRho(x, y), 1);
  return h * Math.pow(Math.max(1 - Math.pow(r, p), 0), 1 / q);
}

/** 노즐(귀 안쪽으로 들어가는 부분)의 시작점과 방향 */
export const NOZZLE = (() => {
  const d = [-0.44, 0.13, -0.89];
  const l = Math.hypot(...d);
  return { o: [-2.6, 0.5, -6.0], d: d.map((v) => v / l), len: 6.4, r0: 3.5, r1: 2.75, tipAt: 2.1 };
})();

/** 케이스: 조약돌 모양 초타원체 */
export const CASE = {
  A: 31.5,
  B: 23.5,
  C: 13.6,
  yc: 13.2,
  n: 2.9,
  m: 2.35,
  split: 15.8,
  seatX: 12.9,
  seatY: 15.9,
  seatZ: 0.4,
};

/** 뚜껑 힌지 축: 분할면 높이의 뒤쪽 가장자리 */
export const HINGE = (() => {
  const { B, C, yc, m, split } = CASE;
  const rho = Math.pow(1 - Math.pow(Math.abs((split - yc) / C), m), 1 / m);
  return { y: split, z: -B * rho };
})();
