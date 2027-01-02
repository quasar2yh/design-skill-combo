// 폰트 외곽선(빌드 때 뽑아 둔 JSON)을 캔버스 경로와 폴리라인으로 바꾼다.
import DATA from '../data/glyphs.json';

// DATA[font][char] = [advance, "M.. L.. Q.. C.. Z"]  (1 em = 1000, y 위로)
export function glyph(font, ch) {
  const f = DATA[font];
  return f && f[ch];
}

const num = (s) => s.match(/-?\d+/g).map(Number);

// 글자 외곽선을 점열로 (1 em = 1)
export function contours(font, ch, step = 4) {
  const g = glyph(font, ch);
  if (!g) return [];
  const out = [];
  let cur = null, last = [0, 0];
  for (const m of g[1].matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const a = m[2] ? num(m[2] + ' ') : [];
    if (m[1] === 'M') { cur = [[a[0], a[1]]]; last = [a[0], a[1]]; }
    else if (m[1] === 'L') { cur.push([a[0], a[1]]); last = [a[0], a[1]]; }
    else if (m[1] === 'Q') {
      for (let i = 1; i <= step; i++) {
        const t = i / step, u = 1 - t;
        cur.push([u * u * last[0] + 2 * u * t * a[0] + t * t * a[2], u * u * last[1] + 2 * u * t * a[1] + t * t * a[3]]);
      }
      last = [a[2], a[3]];
    } else if (m[1] === 'C') {
      for (let i = 1; i <= step; i++) {
        const t = i / step, u = 1 - t;
        cur.push([
          u * u * u * last[0] + 3 * u * u * t * a[0] + 3 * u * t * t * a[2] + t * t * t * a[4],
          u * u * u * last[1] + 3 * u * u * t * a[1] + 3 * u * t * t * a[3] + t * t * t * a[5],
        ]);
      }
      last = [a[4], a[5]];
    } else if (m[1] === 'Z' && cur) {
      // 겹친 시작점 제거 + 너무 가까운 점 정리
      const c = [];
      for (const p of cur) {
        const q = c[c.length - 1];
        if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 9) c.push(p);
      }
      const s = c[0], e = c[c.length - 1];
      if (c.length > 2 && Math.hypot(s[0] - e[0], s[1] - e[1]) < 9) c.pop();
      if (c.length > 2) out.push(c.map(([x, y]) => [x / 1000, y / 1000]));
      cur = null;
    }
  }
  return out;
}
