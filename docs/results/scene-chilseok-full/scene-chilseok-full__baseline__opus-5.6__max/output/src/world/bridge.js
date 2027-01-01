import { rng, gauss } from '../util.js';

// 오작교. x는 서쪽(−)에서 동쪽(+), 은하수는 그 아래를 남북으로 흐른다
export const HALF = 20, RISE = 3.6, WIDTH = 2.3;
export const deckY = (x) => RISE * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, Math.abs(x) / HALF)));
export const deckSlope = (x) => (Math.abs(x) >= HALF ? 0 : -RISE * 0.5 * Math.PI / HALF * Math.sin(Math.PI * x / HALF));

// 다리의 두께. 가운데는 얇고 양 끝으로 갈수록 두터운 홍예 모양
export const thick = (x) => 0.42 + 1.25 * Math.pow(Math.min(1, Math.abs(x) / HALF), 1.7);

// 새 한 마리마다 내려앉을 자리. 0: 등판, 1: 받치는 겹, 2: 옆면과 배, 3: 난간처럼 늘어선 가장자리
export function makeSlots() {
  const r = rng(77777), slots = [];
  const put = (x, y, z, layer) => {
    const toward = x < 0 ? 1 : -1;              // 머리는 다리 가운데를 향한다
    const yaw = (r() < 0.86 ? toward : -toward) > 0 ? 0 : Math.PI;
    slots.push({ x, y: deckY(x) + y, z, yaw: yaw + gauss(r) * 0.20, layer, seed: r(), crow: r() < (layer === 3 ? 0.35 : 0.45) });
  };
  const lay = (stepX, rows, width, y, layer, jx, jy) => {
    for (let i = 0, x = -HALF; x <= HALF; x += stepX, i++) for (let k = 0; k < rows; k++) {
      const z = ((k + 0.5 + (i % 2 ? 0.25 : -0.25)) / rows - 0.5) * width;
      put(x + gauss(r) * jx, y + gauss(r) * jy, z + gauss(r) * 0.022, layer);
    }
  };
  lay(0.245, 12, WIDTH, -0.055, 0, 0.03, 0.010);
  lay(0.300, 9, WIDTH * 0.94, -0.190, 1, 0.05, 0.025);
  for (const s of [-1, 1]) for (let x = -HALF; x <= HALF; x += 0.27) {
    const T = thick(x), n = Math.round((T - 0.2) / 0.155);
    for (let k = 0; k < n; k++) put(x + gauss(r) * 0.07, -0.30 - k * 0.155 + gauss(r) * 0.03, s * (WIDTH * 0.5 - 0.08 - 0.10 * k / (n || 1) - 0.12 * r()), 2);
  }
  for (let x = -HALF; x <= HALF; x += 0.11) put(x + gauss(r) * 0.06, -thick(x) + 0.05 + gauss(r) * 0.06, (r() - 0.5) * WIDTH * 0.8, 2);
  for (const s of [-1, 1]) for (let x = -HALF + 0.3; x < HALF; x += 0.46 + 0.16 * r()) put(x, 0.02 + 0.03 * r(), s * (WIDTH * 0.5 + 0.03 + 0.05 * r()), 3);
  return slots;
}
