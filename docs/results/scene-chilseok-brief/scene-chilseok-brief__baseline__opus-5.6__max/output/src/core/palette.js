// 전통 안료 이름으로 묶은 색 (sRGB)
import { Color } from 'three';

export const PIG = {
  gam: '#0f1839',      // 감색 · 밤하늘 바탕
  jjok: '#1b3163',     // 쪽빛
  byeok: '#3f73ab',    // 벽청
  ok: '#a9d6cc',       // 옥색
  so: '#f1e6cf',       // 소색 (물들이지 않은 무명)
  baek: '#fdf8ec',     // 백색
  songhwa: '#f4d272',  // 송화색
  chija: '#eaa93c',    // 치자색
  dahong: '#d1303a',   // 다홍
  jaju: '#6e2048',     // 자주
  yeonji: '#e0647a',   // 연지
  seokrok: '#3f927c',  // 석록
  seokcheong: '#2d6296', // 석청
  meok: '#11142a',     // 먹
  geum: '#efca7c',     // 금니
  eun: '#d3e0f0',      // 은니
  hwangto: '#b57b3c',  // 황토
  juhong: '#c8402b',   // 주홍 (소나무 줄기)
};

export const lin = (hex) => {
  const c = new Color(hex);
  return [c.r, c.g, c.b];
};
export const col = (hex) => new Color(hex);
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
