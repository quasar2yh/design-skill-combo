// 골목의 설계도. 카메라는 늘 -z 쪽을 바라본다.
// 단위 m. 왼쪽 벽 x<0, 오른쪽 벽 x>0. 왼쪽은 높고 따뜻한 색, 오른쪽은 낮고 차가운 색.
import { M } from '../core/geom.js';

export const LOOP = 20;

// 네온 색 (선형 RGB)
export const COL = {
  red: [1.0, 0.055, 0.03],
  orange: [1.0, 0.2, 0.035],
  amber: [1.0, 0.43, 0.09],
  warm: [1.0, 0.68, 0.36],
  pink: [1.0, 0.09, 0.27],
  magenta: [0.9, 0.06, 0.62],
  violet: [0.42, 0.14, 1.0],
  blue: [0.06, 0.24, 1.0],
  ice: [0.42, 0.72, 1.0],
  cyan: [0.045, 0.66, 0.9],
  teal: [0.03, 0.85, 0.58],
  green: [0.1, 1.0, 0.3],
  white: [0.82, 0.92, 1.0],
};

// x: 벽면까지 거리, h: 높이, g: 1층 높이, fh: 층고
export const BUILDINGS = {
  L: [
    { z0: 19, z1: 6.4, x: 3.05, h: 12.8, g: 3.3, fh: 3.1, m: M.CONCRETE, c: [0.4, 0.39, 0.38], win: 'pair', ground: [['shutter', 15, 12], ['shutter', 11, 8]] },
    { z0: 6.4, z1: -2.6, x: 2.85, h: 13.2, g: 3.3, fh: 3.25, m: M.TILE, c: [0.34, 0.45, 0.42], win: 'pair', ground: [['shutter', 5.8, 2.6], ['door', 1.7, 0.7], ['shutter', -0.1, -2.1]] },
    { z0: -2.6, z1: -10.2, x: 3.0, h: 10.1, g: 3.5, fh: 3.25, m: M.BRICK, c: [0.95, 0.62, 0.5], win: 'pair', ground: [['noodle', -4.0, -8.9]] },
    { z0: -10.2, z1: -19.4, x: 2.72, h: 16.4, g: 3.4, fh: 3.2, m: M.CONCRETE, c: [0.5, 0.48, 0.44], win: 'strip', ground: [['door', -10.9, -11.9], ['shutter', -13, -16], ['glass', -16.7, -18.8]] },
    { z0: -19.4, z1: -28.6, x: 3.0, h: 12.9, g: 3.3, fh: 3.1, m: M.TILE, c: [0.62, 0.52, 0.42], win: 'pair', ground: [['shutter', -20.2, -23.2], ['glass', -24, -27]] },
    { z0: -28.6, z1: -40.5, x: 2.8, h: 17, g: 3.4, fh: 3.3, m: M.CONCRETE, c: [0.36, 0.38, 0.42], win: 'strip', ground: [['shutter', -30, -33], ['glass', -35, -38]] },
    { z0: -40.5, z1: -56, x: 3.0, h: 13.5, g: 3.3, fh: 3.2, m: M.BRICK, c: [0.7, 0.58, 0.55], win: 'pair', ground: [['shutter', -42, -46], ['glass', -48, -52]] },
  ],
  R: [
    { z0: 19, z1: 5.0, x: 2.95, h: 9.9, g: 3.3, fh: 3.1, m: M.BRICK, c: [0.66, 0.6, 0.58], win: 'pair', ground: [['shutter', 15, 11], ['shutter', 10, 6.4]] },
    { z0: 5.0, z1: -3.4, x: 2.85, h: 6.9, g: 3.4, fh: 3.1, m: M.CONCRETE, c: [0.46, 0.5, 0.5], win: 'pair', hut: [1.5, -2.6], ground: [['door', 4.2, 3.2], ['shutter', 2.2, -0.9], ['plain', -1, -3.2]] },
    { z0: -3.4, z1: -12.3, x: 2.66, h: 10.0, g: 3.4, fh: 3.2, m: M.TILE, c: [0.3, 0.36, 0.44], win: 'pair', ground: [['glass', -4.1, -6.8], ['inn', -8.2, -10.4], ['plain', -10.6, -12]] },
    { z0: -12.3, z1: -20.6, x: 2.95, h: 7.0, g: 3.4, fh: 3.1, m: M.BRICK, c: [0.72, 0.62, 0.56], win: 'pair', ground: [['glass', -13.2, -15.4], ['shutter', -16.4, -19.6]] },
    { z0: -20.6, z1: -30.4, x: 2.75, h: 7.3, g: 3.4, fh: 3.2, m: M.CONCRETE, c: [0.44, 0.45, 0.46], win: 'strip', hut: [-22, -26], ground: [['shutter', -21.4, -24.6], ['glass', -25.6, -29]] },
    { z0: -30.4, z1: -42.5, x: 2.9, h: 13.4, g: 3.4, fh: 3.2, m: M.TILE, c: [0.4, 0.42, 0.4], win: 'pair', ground: [['shutter', -32, -35], ['shutter', -37, -40]] },
    { z0: -42.5, z1: -56, x: 2.8, h: 10.2, g: 3.4, fh: 3.2, m: M.CONCRETE, c: [0.42, 0.42, 0.45], win: 'pair', ground: [['glass', -44, -47], ['shutter', -49, -53]] },
  ],
};

export function wallX(side, z) {
  const a = side < 0 ? BUILDINGS.L : BUILDINGS.R;
  for (const b of a) if (z <= b.z0 && z > b.z1) return b.x;
  return 2.9;
}

/* 간판 목록
   kind: neon(돌출 네온) box(돌출 아크릴) round(원형) wall(벽면 가로) led(전광판)
   s: -1 왼쪽 / 1 오른쪽, z: 위치, y: 아래 끝 높이, w/h: 크기
   stroke: true 면 한 줄 획, 아니면 글꼴 외곽선 네온
   k: 밝기, flick: 깜빡임 종류, px: 아틀라스 세로 해상도 배율 */
export const SIGNS = [
  // ── 왼쪽 (따뜻한 쪽)
  { id: 'yeogwan', kind: 'neon', s: -1, z: -1.5, y: 2.75, w: 0.86, h: 2.75, text: '여관', icon: 'onsen', stroke: 1, c: 'red', ic: 'amber', k: 1.25, flick: 'hero' },
  { id: 'norae', kind: 'box', s: -1, z: -3.5, y: 4.45, w: 0.66, h: 2.35, text: '노래방', font: 'jua', bg: '#a3123f', fg: '#ffe9ef', c: 'pink', k: 0.9, sub: '3층' },
  { id: 'tobacco', kind: 'box', s: -1, z: -3.05, y: 2.72, w: 0.46, h: 0.86, text: '담배', font: 'black-han-sans', bg: '#f2efe2', fg: '#b3211a', c: 'warm', k: 0.62 },
  { id: 'guksu', kind: 'wall', s: -1, z: -6.45, y: 2.72, w: 4.7, h: 0.74, text: '24시 국수', font: 'jua', bg: '#f7d9a0', fg: '#b01d12', c: 'warm', k: 0.95 },
  { id: 'bowl', kind: 'neon', s: -1, z: -8.95, y: 3.75, w: 0.95, h: 0.95, icon: 'bowl', c: 'amber', ic: 'amber', k: 1.1 },
  { id: 'dream', kind: 'neon', s: -1, z: -6.6, y: 4.35, w: 0.92, h: 3.5, text: '꿈대여', font: 'do-hyeon', icon: 'moon', c: 'magenta', ic: 'amber', k: 0.95, flick: 'buzz' },
  { id: 'pawn', kind: 'box', s: -1, z: -11.2, y: 3.0, w: 0.78, h: 2.5, text: '전당포', font: 'black-han-sans', bg: '#171208', fg: '#ffc02e', c: 'amber', k: 1.0, border: '#ffc02e' },
  { id: 'billiard', kind: 'box', s: -1, z: -12.3, y: 6.2, w: 0.95, h: 3.5, text: '당구장', font: 'black-han-sans', bg: '#0c5a35', fg: '#f4fff2', c: 'green', k: 0.8, balls: 1, sub: '4층' },
  { id: 'sauna', kind: 'neon', s: -1, z: -14.6, y: 7.3, w: 1.05, h: 3.6, text: '사우나', stroke: 1, c: 'orange', k: 1.15 },
  { id: 'dabang', kind: 'neon', s: -1, z: -16.2, y: 3.2, w: 0.85, h: 2.7, text: '다방', icon: 'cup', stroke: 1, c: 'warm', ic: 'red', k: 0.85 },
  { id: 'manhwa', kind: 'box', s: -1, z: -18.7, y: 5.6, w: 0.95, h: 3.4, text: '만화방', font: 'gugi', bg: '#c4480c', fg: '#fff3d8', c: 'orange', k: 0.85, sub: '지하' },
  { id: 'hof', kind: 'box', s: -1, z: -21.4, y: 3.1, w: 0.85, h: 1.9, text: '호프', font: 'black-han-sans', bg: '#8f1410', fg: '#fff0d0', c: 'red', k: 0.9 },
  { id: 'salon', kind: 'neon', s: -1, z: -23.6, y: 5.8, w: 1.0, h: 3.6, text: '미용실', font: 'do-hyeon', c: 'pink', k: 1.0 },
  { id: 'fortune', kind: 'box', s: -1, z: -26.8, y: 3.3, w: 0.85, h: 2.9, text: '철학관', font: 'song-myung', bg: '#efe3c4', fg: '#9c1a14', c: 'warm', k: 0.6 },
  { id: 'video', kind: 'neon', s: -1, z: -30.2, y: 6.6, w: 1.15, h: 4.2, text: '비디오', stroke: 1, c: 'red', k: 1.1 },
  { id: 'rest', kind: 'box', s: -1, z: -33.5, y: 3.3, w: 0.9, h: 2.6, text: '휴게실', font: 'jua', bg: '#6b2a0e', fg: '#ffdca0', c: 'amber', k: 0.9 },
  { id: 'organ', kind: 'box', s: -1, z: -37.5, y: 7.2, w: 1.2, h: 4.6, text: '인공장기', font: 'do-hyeon', bg: '#b31b2a', fg: '#fff2f0', c: 'pink', k: 0.95 },
  { id: 'inn2', kind: 'neon', s: -1, z: -42.5, y: 4.2, w: 1.1, h: 3.4, text: '여인숙', stroke: 1, c: 'amber', k: 1.1 },
  { id: 'far1', kind: 'box', s: -1, z: -47, y: 6.5, w: 1.3, h: 4.4, text: '기억복원상담', font: 'black-han-sans', bg: '#1a1020', fg: '#ff8a5a', c: 'orange', k: 1.0 },
  { id: 'far2', kind: 'neon', s: -1, z: -52, y: 3.8, w: 1.1, h: 2.8, text: '출구', stroke: 1, c: 'red', k: 1.2 },

  // ── 오른쪽 (차가운 쪽)
  { id: 'pharm', kind: 'box', s: 1, z: -2.55, y: 3.15, w: 0.72, h: 2.6, text: '심야약국', font: 'do-hyeon', bg: '#eafff2', fg: '#06814a', c: 'green', k: 0.72, cross: 1 },
  { id: 'memory', kind: 'neon', s: 1, z: -4.5, y: 3.35, w: 0.94, h: 4.1, text: '기억매입', font: 'do-hyeon', c: 'cyan', k: 1.25, flick: 'hero2' },
  { id: 'vacancy', kind: 'neon', s: 1, z: -7.95, y: 2.55, w: 1.02, h: 0.98, text: '빈방/있음', stroke: 1, c: 'green', k: 1.2, flick: 'vacancy', rows: 1 },
  { id: 'eye', kind: 'neon', s: 1, z: -6.9, y: 6.1, w: 0.95, h: 3.3, text: '의안', icon: 'eye', font: 'do-hyeon', c: 'teal', ic: 'ice', k: 1.0 },
  { id: 'sukbak', kind: 'box', s: 1, z: -10.7, y: 3.6, w: 0.82, h: 3.0, text: '여인숙', font: 'yeon-sung', bg: '#0d3a55', fg: '#dff6ff', c: 'cyan', k: 0.95 },
  { id: 'capsule', kind: 'box', s: 1, z: -12.0, y: 7.3, w: 0.9, h: 2.5, text: '수면캡슐', font: 'gugi', bg: '#12224f', fg: '#b9d8ff', c: 'blue', k: 1.1 },
  { id: 'barber', kind: 'box', s: 1, z: -13.0, y: 2.9, w: 0.7, h: 2.0, text: '이발소', font: 'do-hyeon', bg: '#f0f6ff', fg: '#1a3fae', c: 'ice', k: 0.62 },
  { id: 'body', kind: 'neon', s: 1, z: -15.4, y: 3.9, w: 1.0, h: 3.9, text: '의체수리', font: 'do-hyeon', c: 'ice', k: 1.1 },
  { id: 'watch', kind: 'box', s: 1, z: -17.6, y: 2.9, w: 0.74, h: 2.3, text: '시계수리', font: 'song-myung', bg: '#0f2a25', fg: '#8ff0cf', c: 'teal', k: 0.85 },
  { id: 'key', kind: 'box', s: 1, z: -20.2, y: 4.2, w: 0.8, h: 1.7, text: '열쇠', font: 'black-han-sans', bg: '#e8d21c', fg: '#1b1a12', c: 'amber', k: 0.6 },
  { id: 'android', kind: 'box', s: 1, z: -22.4, y: 3.2, w: 0.95, h: 3.6, text: '인형병원', font: 'gugi', bg: '#1f1440', fg: '#cfc0ff', c: 'violet', k: 1.05 },
  { id: 'game', kind: 'neon', s: 1, z: -26, y: 3.8, w: 0.95, h: 3.0, text: '오락실', stroke: 1, c: 'cyan', k: 1.1 },
  { id: 'far3', kind: 'neon', s: 1, z: -31.2, y: 5.2, w: 1.2, h: 4.4, text: '사진관', font: 'do-hyeon', c: 'teal', k: 1.0 },
  { id: 'far4', kind: 'box', s: 1, z: -35, y: 3.4, w: 0.95, h: 3.0, text: '중고부품', font: 'do-hyeon', bg: '#0b3140', fg: '#9fe8ff', c: 'cyan', k: 0.95 },
  { id: 'far5', kind: 'box', s: 1, z: -38.5, y: 7.4, w: 1.2, h: 4.4, text: '유전자상담', font: 'black-han-sans', bg: '#0a2a66', fg: '#d8ecff', c: 'blue', k: 1.1 },
  { id: 'far6', kind: 'neon', s: 1, z: -44, y: 4.0, w: 1.2, h: 3.6, text: '야시장', stroke: 1, c: 'green', k: 1.0 },
  { id: 'far7', kind: 'box', s: 1, z: -49, y: 5.0, w: 1.2, h: 4.0, text: '무인전당포', font: 'black-han-sans', bg: '#101a1c', fg: '#7ff3ff', c: 'cyan', k: 1.0 },
];

// 육교에 걸린 전광판 문구 (흐르는 글씨)
export const LED_TEXT = '산성비 주의보 발령 중   ·   외출을 삼가십시오   ·   막차는 끊겼습니다   ·   ';
// 먼 고층 건물의 기업 광고. 이 장면에서 끝까지 꺼지지 않는 유일한 불빛.
export const AD_TEXT = '당신은 혼자가 아닙니다';
export const BILLBOARD = ['잊고 싶은 기억', '최고가 매입'];
export const GROUND_TEXT = '주차금지';
export const CAB_TEXT = '빈차';
export const POSTERS = [
  { t: ['철거'], f: 'black-han-sans', k: 'spray' },
  { t: ['임대', '문의'], f: 'black-han-sans', k: 'lease' },
  { t: ['사람을', '찾습니다'], f: 'do-hyeon', k: 'missing' },
  { t: ['폐업'], f: 'black-han-sans', k: 'closed' },
  { t: ['출입금지'], f: 'do-hyeon', k: 'warn' },
  { t: ['기억', '삽니다'], f: 'jua', k: 'flyer' },
];
export const VENDING_TEXT = ['따뜻한 커피', '음료'];

// 글꼴별로 필요한 글자 모으기 (빌드 도구가 쓴다)
export function neededGlyphs() {
  const need = {};
  const add = (f, t) => {
    need[f] = need[f] || new Set();
    for (const ch of t) if (ch.trim()) need[f].add(ch);
  };
  for (const s of SIGNS) {
    if (s.font && s.text) add(s.font, s.text);
    if (s.sub) add('do-hyeon', s.sub);
  }
  add('gugi', LED_TEXT);
  add('do-hyeon', LED_TEXT);
  add('do-hyeon', AD_TEXT);
  BILLBOARD.forEach((t) => add('black-han-sans', t));
  add('black-han-sans', GROUND_TEXT);
  add('black-han-sans', CAB_TEXT);
  add('do-hyeon', CAB_TEXT);
  POSTERS.forEach((p) => p.t.forEach((t) => add(p.f, t)));
  VENDING_TEXT.forEach((t) => add('do-hyeon', t));
  add('do-hyeon', '0123456789층호실연중무휴환영');
  return need;
}
