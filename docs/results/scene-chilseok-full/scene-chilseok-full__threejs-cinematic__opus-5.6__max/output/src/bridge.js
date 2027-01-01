// 오작교의 모양. 화면 쪽과 워커가 같은 식을 쓴다.
// x: 서(-) -> 동(+),  z: 남(+) -> 북(-),  단위 m
export const L = 34;                 // 다리 반 길이
const H = 6.4;                       // 가운데 높이
export const RIVER_Y = -6;
export const N_BIRDS = 6000;
export const BIRD = 1.42;            // 새 크기 배율 (넓은 숏에서도 날갯짓이 보이도록)

// 양 끝은 구름에 완만하게 닿고 가운데가 솟은 홍예
export const deckY = (x) => { const k = 1 - (x / L) * (x / L); return k > 0 ? H * k * k : 0; };
export const deckHalf = (x) => 1.55 + 0.5 * Math.pow(Math.min(1, Math.abs(x) / L), 3);
const thick = (x) => { const a = Math.min(1, Math.abs(x) / L); return 0.80 + 3.6 * Math.pow(Math.max(0, (a - 0.30) / 0.70), 1.9); };

// 새 한 마리마다 앉을 자리. [x, y, z, 머리 방향(yaw), 종류(0 까치, 1 까마귀), 씨앗, 윗줄 여부, 상판에서 내려온 깊이 0..1]
export function makeSlots(rng) {
  const S = new Float32Array(N_BIRDS * 8);
  let n = 0;
  const put = (x, y, z, yaw, top) => {
    if (n >= N_BIRDS) return;
    S.set([x, y, z, yaw, rng() < 0.6 ? 0 : 1, rng(), top, Math.min(1, Math.max(0, (deckY(x) - 0.1 - y) / 2.2))], n * 8); n++;
  };
  // 윗줄: 등을 맞대고 가운데를 향해 줄지은 상판
  const DX = 0.40, DZ = 0.36;
  for (let i = 0, x = -L + 0.3; x < L - 0.3; x += DX, i++) {
    const w = deckHalf(x), k = Math.round((2 * w) / DZ);
    for (let j = 0; j < k; j++) {
      const z = -w + ((j + 0.5) / k) * 2 * w + ((i & 1) - 0.5) * 0.16 + rng.range(-0.05, 0.05);
      const xx = x + rng.range(-0.08, 0.08);
      put(xx, deckY(xx) - 0.085 + rng.range(-0.02, 0.015), z, (x < 0 ? 0 : Math.PI) + rng.gauss() * 0.30, 1);
    }
  }
  // 아랫줄: 홍예의 두께를 채운다. 바깥쪽은 물살을 거슬러 날개를 편다.
  while (n < N_BIRDS) {
    const a = Math.pow(rng(), 0.72), x = (rng() < 0.5 ? -1 : 1) * a * (L - 0.2), t = thick(x), w = deckHalf(x) * (1 - 0.1 * rng());
    const d = 0.24 + Math.pow(rng(), 1.15) * Math.max(0.05, t - 0.2);
    put(x, deckY(x) - d, rng.range(-w, w), (x < 0 ? 0 : Math.PI) + rng.gauss() * 0.75, 0);
  }
  return S;
}
