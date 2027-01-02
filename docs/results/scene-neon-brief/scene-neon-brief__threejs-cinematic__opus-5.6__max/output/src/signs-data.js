// Every sign in the alley. side: -1 left wall, +1 right wall. y = bottom edge, metres.
// Motif: everything that is lit is vacant. The left wall runs cool, the right wall runs warm,
// so a person in the middle gets two different rims.

export const INK = {
  teal: '#18d9c4', aqua: '#62eaff', jade: '#2fe08c', ice: '#d9f4ff', cobalt: '#3a66ff',
  red: '#ff2f14', ruby: '#ff1536', amber: '#ff8a1e', gold: '#ffbe45', pink: '#ff3f7c', cream: '#ffe2b4', violet: '#8a5cff',
};

// Lightboxes: k 'box'. style: 'dark' lit letters on a dark face, 'full' lit face, 'split' colour blocks.
// Neon: k 'neon' (tubes on a panel) or 'open' (tubes on a wire frame).
export const SIGNS = [
  // ---- left, cool ----
  { k: 'box', side: -1, z: 4.4, y: 3.2, w: 0.86, h: 3.5, t: '전당포', f: 'song', style: 'full', bg: '#07453e', ink: '#f4ecd2', sub: '귀금속', gain: 1.3 },
  { k: 'neon', side: -1, z: 1.3, y: 5.1, w: 1.5, h: 1.62, t: ['빈방', '있음'], c: 'red', size: 0.54, border: 'cream', flick: 1, hero: true },
  { k: 'box', side: -1, z: 1.9, y: 2.5, w: 0.66, h: 1.7, t: '산소', f: 'doh', style: 'split', bg: '#e9fbff', bg2: '#0a7f9a', ink: '#075a74', ink2: '#eaffff', sub: '충전', gain: 1.5 },
  { k: 'box', side: -1, z: -1.1, y: 2.45, w: 0.62, h: 1.5, t: '열쇠', f: 'jua', style: 'dark', bg: '#14110b', ink: '#ffc27a', sub: '도장', gain: 1.5 },
  { k: 'box', side: -1, z: -1.5, y: 7.2, w: 0.9, h: 3.9, t: '의체수리', f: 'bhs', style: 'dark', bg: '#041b20', ink: '#5cf0ff', gain: 2.6 },
  { k: 'cross', side: -1, z: -3.4, y: 2.75, w: 0.92, h: 0.92, c: 'jade' },
  { k: 'neon', side: -1, z: -4.1, y: 4.5, w: 1.16, h: 4.9, t: '은하장', c: 'teal', size: 0.86, border: 'jade', motif: 'star', tail: '여관' },
  { k: 'box', side: -1, z: -6.3, y: 2.5, w: 0.84, h: 2.7, t: '심야의원', f: 'doh', style: 'full', bg: '#0c5f63', ink: '#ecfffb', gain: 1.5 },
  { k: 'box', side: -1, z: -7.4, y: 6.3, w: 0.82, h: 4.3, t: '인공장기', f: 'bhs', style: 'full', bg: '#cfeef2', ink: '#0b4f8a', gain: 0.95, sick: 0.4 },
  { k: 'open', side: -1, z: -9.2, y: 2.9, w: 0.8, h: 2.9, t: '만화방', c: 'aqua', size: 0.66 },
  { k: 'box', side: -1, z: -10.3, y: 6.9, w: 1.0, h: 3.6, t: '꿈대여', f: 'yeon', style: 'dark', bg: '#0a0c26', ink: '#8fa2ff', gain: 2.6 },
  { k: 'box', side: -1, z: -12.0, y: 2.5, w: 0.76, h: 1.9, t: '세탁', f: 'jua', style: 'full', bg: '#1290a8', ink: '#f6ffff', gain: 1.4 },
  { k: 'neon', side: -1, z: -13.2, y: 4.9, w: 1.05, h: 3.9, t: '당구장', c: 'jade', size: 0.74, border: 'teal', motif: 'balls' },
  { k: 'led', side: -1, z: -15.3, y: 2.6, w: 0.5, h: 3.3, t: '막차 끊김   첫차 미정   ', c: 'amber', dir: 'v' },
  { k: 'box', side: -1, z: -16.4, y: 6.4, w: 1.0, h: 5.2, t: '중고인형', f: 'bhs', style: 'dark', bg: '#05201d', ink: '#3ff0b4', gain: 2.4 },
  { k: 'box', side: -1, z: -18.3, y: 2.9, w: 0.9, h: 2.8, t: '사진관', f: 'song', style: 'full', bg: '#d9e7d8', ink: '#14403a', gain: 0.9 },
  { k: 'open', side: -1, z: -20.2, y: 5.5, w: 1.0, h: 2.5, t: '주점', c: 'pink', size: 0.86 },
  { k: 'box', side: -1, z: -22.4, y: 3.0, w: 1.0, h: 4.8, t: '달이주상담', f: 'doh', style: 'full', bg: '#9fc7d4', ink: '#0d2c4a', gain: 1.1 },
  { k: 'box', side: -1, z: -25.0, y: 7.2, w: 1.1, h: 4.6, t: '공기팝니다', f: 'doh', style: 'dark', bg: '#04161c', ink: '#7af7ff', gain: 2.2 },
  { k: 'open', side: -1, z: -26.6, y: 2.8, w: 0.9, h: 2.3, t: '여관', c: 'red', size: 0.78 },
  { k: 'box', side: -1, z: -28.8, y: 4.2, w: 0.9, h: 3.8, t: '야간약국', f: 'bhs', style: 'full', bg: '#0b6b4f', ink: '#eafff2', gain: 1.5 },

  // ---- right, warm ----
  { k: 'pole', side: 1, z: 3.1, y: 2.0, w: 0.3, h: 1.15 },
  { k: 'open', side: 1, z: 2.5, y: 3.6, w: 0.84, h: 2.9, t: '이발소', c: 'red', size: 0.68 },
  { k: 'box', side: 1, z: 1.0, y: 6.9, w: 0.95, h: 3.5, t: '철학관', f: 'song', style: 'full', bg: '#6a0d10', ink: '#ffcf6a', gain: 1.6 },
  { k: 'disc', side: 1, z: 0.3, y: 2.6, w: 0.96, h: 0.96, t: '약', f: 'bhs', bg: '#c3121c', ink: '#fff3ea', gain: 1.8 },
  { k: 'neon', side: 1, z: -0.9, y: 4.2, w: 1.06, h: 2.9, t: '다방', c: 'amber', size: 0.8, border: 'red', motif: 'cup' },
  { k: 'neon', side: 1, z: -3.0, y: 4.9, w: 1.3, h: 6.3, t: '기억삽니다', c: 'ruby', size: 0.92, border: 'gold', hero: true },
  { k: 'box', side: 1, z: -2.7, y: 2.45, w: 0.66, h: 1.75, t: '외상', f: 'dok', style: 'full', bg: '#e8c98c', ink: '#5a1208', sub: '사절', gain: 0.8 },
  { k: 'box', side: 1, z: -5.1, y: 2.6, w: 0.86, h: 2.5, t: '왕대포', f: 'dok', style: 'full', bg: '#c96a10', ink: '#2a0a02', gain: 1.25 },
  { k: 'led', side: 1, z: -6.0, y: 9.9, w: 1.9, h: 0.66, t: '오늘 밤 산성비 · 우산을 챙기세요      ', c: 'red', dir: 'h' },
  { k: 'box', side: 1, z: -7.9, y: 2.5, w: 0.9, h: 2.1, t: '국수', f: 'dok', style: 'full', bg: '#ffb65a', ink: '#5b1005', gain: 1.5 },
  { k: 'bowl', side: 1, z: -7.9, y: 4.75, w: 1.0, h: 0.95, c: 'gold' },
  { k: 'open', side: 1, z: -9.0, y: 6.0, w: 1.1, h: 3.7, t: '노래방', c: 'pink', size: 0.88 },
  { k: 'box', side: 1, z: -11.2, y: 2.9, w: 0.7, h: 1.7, t: '만두', f: 'jua', style: 'dark', bg: '#1a0704', ink: '#ff9a3a', gain: 2.4 },
  { k: 'box', side: 1, z: -12.3, y: 5.5, w: 1.0, h: 4.4, t: '전기충전', f: 'bhs', style: 'split', bg: '#f2b233', bg2: '#3a1503', ink: '#3a1503', ink2: '#ffc65a', gain: 1.2, sub: '급속' },
  { k: 'neon', side: 1, z: -14.3, y: 2.7, w: 0.94, h: 3.6, t: '심야분식', c: 'red', size: 0.7, border: 'amber' },
  { k: 'box', side: 1, z: -16.0, y: 7.0, w: 0.96, h: 4.2, t: '중력안마', f: 'bhs', style: 'full', bg: '#8c1244', ink: '#ffe6ee', gain: 1.3 },
  { k: 'box', side: 1, z: -17.3, y: 2.8, w: 0.9, h: 2.8, t: '미용실', f: 'jua', style: 'full', bg: '#f0c9c4', ink: '#8a1638', gain: 0.85 },
  { k: 'open', side: 1, z: -19.4, y: 5.2, w: 0.96, h: 2.5, t: '당구', c: 'gold', size: 0.84 },
  { k: 'box', side: 1, z: -21.2, y: 2.9, w: 1.0, h: 4.4, t: '복제상담', f: 'song', style: 'dark', bg: '#1c0603', ink: '#ff7a2a', gain: 2.4 },
  { k: 'neon', side: 1, z: -23.8, y: 6.2, w: 1.1, h: 4.2, t: '별장여관', c: 'ruby', size: 0.82, border: 'pink' },
  { k: 'box', side: 1, z: -25.9, y: 2.8, w: 1.0, h: 4.3, t: '기억금고', f: 'bhs', style: 'full', bg: '#a3270c', ink: '#ffe2b4', gain: 1.4 },
  { k: 'box', side: 1, z: -28.6, y: 4.0, w: 0.9, h: 3.6, t: '유전자', f: 'doh', style: 'dark', bg: '#140404', ink: '#ff4b5c', gain: 2.4 },
];

// Lit boards left standing on the ground. x = centre, ry = turn.
export const STAND = [
  { x: 2.12, z: -0.35, ry: -0.24, w: 0.42, h: 1.16, t: '영업종료', f: 'doh', style: 'full', bg: '#c93312', ink: '#fff0d8', gain: 1.9 },
];

// Flat shop signs along the walls, above the ground floor. z = centre.
export const FASCIA = [
  { side: -1, z: 3.6, y: 2.62, w: 4.6, h: 0.72, t: '만물 전당포', f: 'song', style: 'full', bg: '#0b3d38', ink: '#f1e6c6', gain: 0.9 },
  { side: -1, z: -5.0, y: 2.6, w: 3.4, h: 0.7, t: '은하장 여관', f: 'doh', style: 'full', bg: '#0a5a62', ink: '#eaffff', gain: 1.1 },
  { side: -1, z: -10.6, y: 2.66, w: 3.6, h: 0.66, t: '의체 부품 · 중고 매입', f: 'bhs', style: 'dark', bg: '#07181c', ink: '#7ce9ff', gain: 1.5 },
  { side: -1, z: -17.2, y: 2.7, w: 4.0, h: 0.7, t: '증명사진 · 영정사진', f: 'song', style: 'full', bg: '#cfe0d2', ink: '#173f39', gain: 0.6 },
  { side: -1, z: -24.0, y: 2.7, w: 4.4, h: 0.75, t: '임대 문의', f: 'bhs', style: 'full', bg: '#c8d8dc', ink: '#9a1020', gain: 0.5 },
  { side: 1, z: 3.0, y: 2.62, w: 3.2, h: 0.66, t: '모범 이발소', f: 'jua', style: 'full', bg: '#e2ddd0', ink: '#a3181c', gain: 0.7 },
  { side: 1, z: -1.6, y: 2.62, w: 3.6, h: 0.72, t: '새벽 약국', f: 'bhs', style: 'full', bg: '#b0121a', ink: '#fff1e6', gain: 0.8 },
  { side: 1, z: -10.6, y: 2.56, w: 4.0, h: 0.62, t: '할머니 국수', f: 'dok', style: 'full', bg: '#f2a548', ink: '#4a0f05', gain: 1.1 },
  { side: 1, z: -18.0, y: 2.66, w: 4.2, h: 0.7, t: '정든 미용실', f: 'jua', style: 'full', bg: '#e8b9b2', ink: '#7a1230', gain: 0.6 },
  { side: 1, z: -24.6, y: 2.7, w: 4.6, h: 0.74, t: '점포 정리', f: 'bhs', style: 'full', bg: '#c9320f', ink: '#ffe9c0', gain: 0.8 },
];

// Other lettering that needs font outlines: billboard, taxi, menus, posters, vending machine.
export const EXTRA_TEXT = {
  bhs: '달로떠나세요이주마지막모집마감하루전자판기냉온임대점포정리택시빈차 ·0123456789시분원',
  doh: '빈차택시예약공무달로떠나세요지구를마지막으로본날안심귀가영업종료막차끊김첫차미정오늘밤산성비우산을챙기세요 ·:0123456789주의고압위험만지마시오사람찾습니다',
  song: '달이주설명회사람을찾습니다마지막모집 ·',
  dok: '국수만두김밥어묵외상사절왕대포할머니잔치비빔 ',
  jua: '국수만두김밥어묵라면순대오천원 0123456789',
  yeon: '꿈대여',
};
