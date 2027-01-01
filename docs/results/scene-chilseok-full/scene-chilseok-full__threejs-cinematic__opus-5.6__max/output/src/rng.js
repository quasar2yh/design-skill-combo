// 재현 가능한 난수: 매 반복, 매 기기에서 같은 그림이 나온다
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(Math.PI * 2 * r());
  return r;
}
