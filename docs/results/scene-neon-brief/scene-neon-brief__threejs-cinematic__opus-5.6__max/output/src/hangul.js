// A single-stroke Hangul alphabet for bent-glass neon.
//
// Real neon letters are one tube following the skeleton of the letter, not the outline of a font.
// Each jamo is a set of polylines in a unit box (x right, y up); syllables are composed by the
// usual left / top / bottom layout, then every stroke becomes a bent glass tube.

import { fillet } from './geo.js';

const O = (cx, cy, rx, ry) => ({ o: [cx, cy, rx, ry] });
const box = [[0, 1], [0, 0], [1, 0], [1, 1]];

const CONS = {
  'ㄱ': [[[0, 1], [1, 1], [0.92, 0]]],
  'ㄴ': [[[0, 1], [0, 0], [1, 0]]],
  'ㄷ': [[[1, 1], [0, 1], [0, 0], [1, 0]]],
  'ㄹ': [[[0, 1], [1, 1], [1, 0.52], [0, 0.52], [0, 0], [1, 0]]],
  'ㅁ': [{ closed: box }],
  'ㅂ': [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0.0, 0.5], [1, 0.5]]],
  'ㅅ': [[[0.5, 1], [0.42, 0.55], [0, 0]], [[0.47, 0.62], [1, 0]]],
  'ㅇ': [O(0.5, 0.5, 0.5, 0.5)],
  'ㅈ': [[[0, 1], [1, 1]], [[0.5, 1], [0.42, 0.55], [0, 0]], [[0.47, 0.6], [1, 0]]],
  'ㅊ': [[[0.3, 1], [0.7, 1]], [[0, 0.76], [1, 0.76]], [[0.5, 0.76], [0.42, 0.42], [0, 0]], [[0.47, 0.46], [1, 0]]],
  'ㅋ': [[[0, 1], [1, 1], [0.92, 0]], [[0, 0.52], [0.94, 0.52]]],
  'ㅌ': [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [0.94, 0.5]]],
  'ㅍ': [[[0, 1], [1, 1]], [[0, 0], [1, 0]], [[0.3, 1], [0.3, 0]], [[0.7, 1], [0.7, 0]]],
  'ㅎ': [[[0.3, 1], [0.7, 1]], [[0, 0.76], [1, 0.76]], O(0.5, 0.29, 0.36, 0.29)],
};
const dbl = (k) => [[k, 0, 0.44], [k, 0.56, 1]];
const DOUBLE = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
const CLUSTER = { 'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'], 'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㅄ': ['ㅂ', 'ㅅ'] };

const VERT = {
  'ㅏ': [[[0.22, 1], [0.22, 0]], [[0.22, 0.52], [1, 0.52]]],
  'ㅐ': [[[0.1, 0.97], [0.1, 0.03]], [[0.9, 1], [0.9, 0]], [[0.1, 0.52], [0.9, 0.52]]],
  'ㅑ': [[[0.22, 1], [0.22, 0]], [[0.22, 0.66], [1, 0.66]], [[0.22, 0.38], [1, 0.38]]],
  'ㅒ': [[[0.1, 0.97], [0.1, 0.03]], [[0.9, 1], [0.9, 0]], [[0.1, 0.64], [0.9, 0.64]], [[0.1, 0.4], [0.9, 0.4]]],
  'ㅓ': [[[0.84, 1], [0.84, 0]], [[0, 0.52], [0.84, 0.52]]],
  'ㅔ': [[[0.95, 1], [0.95, 0]], [[0.48, 0.97], [0.48, 0.03]], [[-0.06, 0.52], [0.48, 0.52]]],
  'ㅕ': [[[0.84, 1], [0.84, 0]], [[0, 0.66], [0.84, 0.66]], [[0, 0.38], [0.84, 0.38]]],
  'ㅖ': [[[0.95, 1], [0.95, 0]], [[0.48, 0.97], [0.48, 0.03]], [[-0.06, 0.64], [0.48, 0.64]], [[-0.06, 0.4], [0.48, 0.4]]],
  'ㅣ': [[[0.5, 1], [0.5, 0]]],
};
const HORI = {
  'ㅗ': [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  'ㅛ': [[[0, 0], [1, 0]], [[0.33, 0], [0.33, 1]], [[0.67, 0], [0.67, 1]]],
  'ㅜ': [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
  'ㅠ': [[[0, 1], [1, 1]], [[0.33, 1], [0.33, 0]], [[0.67, 1], [0.67, 0]]],
  'ㅡ': [[[0, 0.5], [1, 0.5]]],
};
const MIX = { 'ㅘ': ['ㅗ', 'ㅏ'], 'ㅙ': ['ㅗ', 'ㅐ'], 'ㅚ': ['ㅗ', 'ㅣ'], 'ㅝ': ['ㅜ', 'ㅓ'], 'ㅞ': ['ㅜ', 'ㅔ'], 'ㅟ': ['ㅜ', 'ㅣ'], 'ㅢ': ['ㅡ', 'ㅣ'] };

const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

function place(strokes, [x0, x1, y0, y1], out) {
  const X = (x) => x0 + (x1 - x0) * x, Y = (y) => y0 + (y1 - y0) * y;
  for (const s of strokes) {
    if (s.o) out.push({ o: [X(s.o[0]), Y(s.o[1]), s.o[2] * (x1 - x0), s.o[3] * (y1 - y0)] });
    else if (s.closed) out.push({ closed: s.closed.map(([x, y]) => [X(x), Y(y)]) });
    else out.push(s.map(([x, y]) => [X(x), Y(y)]));
  }
}
function consonant(ch, b, out) {
  const two = DOUBLE[ch] ? [DOUBLE[ch], DOUBLE[ch]] : CLUSTER[ch];
  if (two) {
    const w = b[1] - b[0];
    place(CONS[two[0]], [b[0], b[0] + w * 0.43, b[2], b[3]], out);
    place(CONS[two[1]], [b[0] + w * 0.57, b[1], b[2], b[3]], out);
  } else place(CONS[ch], b, out);
}

const DIGIT = {
  '0': [O(0.5, 0.5, 0.32, 0.5)],
  '1': [[[0.3, 0.82], [0.55, 1], [0.55, 0]]],
  '2': [[[0.14, 0.72], [0.2, 0.94], [0.5, 1], [0.82, 0.9], [0.82, 0.62], [0.14, 0], [0.86, 0]]],
  '4': [[[0.68, 0], [0.68, 1], [0.1, 0.3], [0.92, 0.3]]],
};

// Strokes of one syllable in the unit em box.
function syllable(ch) {
  const out = [];
  if (DIGIT[ch]) { place(DIGIT[ch], [0.1, 0.9, 0.04, 0.96], out); return out; }
  const code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return out;
  const cho = CHO[Math.floor(code / 588)], jung = JUNG[Math.floor((code % 588) / 28)], jong = JONG[code % 28];
  const f = !!jong;
  if (VERT[jung]) {
    const wide = 'ㅐㅒㅔㅖ'.includes(jung);
    consonant(cho, f ? [0.06, wide ? 0.48 : 0.54, 0.5, 0.95] : [0.06, wide ? 0.48 : 0.54, 0.16, 0.86], out);
    place(VERT[jung], f ? [wide ? 0.62 : 0.68, 0.97, 0.4, 1] : [wide ? 0.62 : 0.68, 0.97, 0, 1], out);
  } else if (HORI[jung]) {
    const wk = 'ㄱㅋ'.includes(cho) ? 0.22 : 0.2;
    consonant(cho, f ? [wk, 1 - wk, 0.66, 1] : [wk, 1 - wk, 0.48, 0.98], out);
    const hb = jung === 'ㅡ' ? [0.36, 0.56] : f ? [0.4, 0.56] : [0.08, 0.34];
    place(HORI[jung], [0.02, 0.98, jung === 'ㅡ' && !f ? 0.1 : hb[0], jung === 'ㅡ' && !f ? 0.3 : hb[1]], out);
  } else {
    const [h, v] = MIX[jung];
    consonant(cho, f ? [0.08, 0.52, 0.64, 0.98] : [0.08, 0.52, 0.46, 0.92], out);
    place(HORI[h], f ? [0.0, 0.6, 0.42, 0.54] : [0.0, 0.6, 0.12, 0.32], out);
    place(VERT[v], f ? [0.7, 0.98, 0.38, 1] : [0.7, 0.98, 0, 1], out);
  }
  if (f) consonant(jong, 'ㄱㄴㄷㄹㅁㅂㅇㅅ'.includes(jong) ? [0.2, 0.84, 0.0, 0.28] : [0.16, 0.88, 0.0, 0.3], out);
  return out;
}

// Turn strokes into dense 2D paths with bent corners. size in metres.
export function paths(strokes, size, r = 0.06) {
  const out = [];
  for (const s of strokes) {
    if (s.o) {
      const [cx, cy, rx, ry] = s.o, n = 26, p = [];
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * 0.5 + 0.12 + (i / n) * (Math.PI * 2 - 0.24);
        p.push([(cx + Math.cos(a) * rx) * size, (cy + Math.sin(a) * ry) * size]);
      }
      out.push({ p, closed: false });
    } else if (s.closed) {
      out.push({ p: fillet(s.closed.map(([x, y]) => [x * size, y * size]), r * size, 4, true), closed: true });
    } else {
      out.push({ p: fillet(s.map(([x, y]) => [x * size, y * size]), r * size, 4, false), closed: false });
    }
  }
  return out;
}

// Lay out a word. dir 'h' or 'v'. Returns paths in metres, centred on the origin.
export function word(text, size, dir = 'h', gap = 0.16) {
  const chars = [...text];
  const adv = chars.map((c) => (c === ' ' ? 0.4 : 1 + gap));
  const total = adv.reduce((a, b) => a + b, 0) - gap;
  const out = [];
  let o = 0;
  chars.forEach((c, i) => {
    if (c !== ' ') {
      for (const q of paths(syllable(c), size)) {
        const dx = dir === 'h' ? (o - total / 2) * size : -size / 2;
        const dy = dir === 'h' ? -size / 2 : (total / 2 - o - 1) * size;
        out.push({ p: q.p.map(([x, y]) => [x + dx, y + dy]), closed: q.closed, ch: i });
      }
    }
    o += adv[i];
  });
  out.width = dir === 'h' ? total * size : size;
  out.height = dir === 'h' ? size : total * size;
  return out;
}
