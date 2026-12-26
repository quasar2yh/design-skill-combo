// 절차적 캔버스 텍스처: 재질을 색이 아니라 "무늬"로도 구분 (나뭇결 / 돌 줄눈 / 유리 마름모 격자 + 반사)
import * as THREE from 'three';

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toTex(c, srgb = true, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

// 나뭇결: 가로(u) 방향으로 흐르는 물결 줄무늬 + 옹이
export function woodTextures() {
  const S = 256;
  const [c, g] = canvas(S);
  const [bc, bg] = canvas(S);
  const r = mulberry(7);
  g.fillStyle = '#a5713f';
  g.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, S, S);
  // 판자 이음매 (세로 방향 띠)
  for (let i = 0; i < 70; i++) {
    const y0 = r() * S;
    const amp = 2 + r() * 5;
    const k = 1 + Math.floor(r() * 3);
    const ph = r() * Math.PI * 2;
    const dark = r() < 0.55;
    g.strokeStyle = dark ? `rgba(70,38,16,${0.25 + r() * 0.35})` : `rgba(230,180,120,${0.12 + r() * 0.2})`;
    g.lineWidth = 0.8 + r() * 2.2;
    bg.strokeStyle = dark ? 'rgba(40,40,40,0.5)' : 'rgba(170,170,170,0.35)';
    bg.lineWidth = g.lineWidth;
    for (const off of [-S, 0, S]) {
      g.beginPath(); bg.beginPath();
      for (let x = 0; x <= S; x += 4) {
        const y = y0 + off + Math.sin((x / S) * Math.PI * 2 * k + ph) * amp;
        if (x === 0) { g.moveTo(x, y); bg.moveTo(x, y); } else { g.lineTo(x, y); bg.lineTo(x, y); }
      }
      g.stroke(); bg.stroke();
    }
  }
  // 옹이
  for (let i = 0; i < 3; i++) {
    const x = r() * S, y = r() * S;
    for (let k = 6; k > 0; k--) {
      g.strokeStyle = `rgba(60,30,12,${0.18 + k * 0.05})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(x, y, k * 3.2, k * 1.6, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = 'rgba(50,25,10,0.7)';
    g.beginPath(); g.ellipse(x, y, 3, 1.6, 0, 0, Math.PI * 2); g.fill();
  }
  // 가장자리 판자 띠 (두꺼운 홈)
  g.fillStyle = 'rgba(50,25,10,0.55)';
  g.fillRect(0, S / 2 - 2, S, 3);
  bg.fillStyle = '#202020';
  bg.fillRect(0, S / 2 - 2, S, 3);
  return { map: toTex(c), bump: toTex(bc, false) };
}

// 돌: 엇갈린 벽돌 줄눈 + 반점
export function stoneTextures() {
  const S = 256;
  const [c, g] = canvas(S);
  const [bc, bg] = canvas(S);
  const r = mulberry(11);
  g.fillStyle = '#5e5a66'; // 줄눈(어두운 모르타르)
  g.fillRect(0, 0, S, S);
  bg.fillStyle = '#000';
  bg.fillRect(0, 0, S, S);
  const rows = 4, bh = S / rows, bw = S / 2;
  for (let row = 0; row < rows; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let i = -1; i < 3; i++) {
      const x = i * bw + off, y = row * bh;
      const l = 128 + Math.floor(r() * 30);
      g.fillStyle = `rgb(${l + 8},${l + 2},${l + 14})`;
      const m = 5;
      g.fillRect(x + m, y + m, bw - m * 2, bh - m * 2);
      bg.fillStyle = '#bbb';
      bg.fillRect(x + m, y + m, bw - m * 2, bh - m * 2);
      // 위쪽 밝은 모서리, 아래 어두운 모서리
      g.fillStyle = 'rgba(255,240,230,0.18)';
      g.fillRect(x + m, y + m, bw - m * 2, 3);
      g.fillStyle = 'rgba(30,20,40,0.25)';
      g.fillRect(x + m, y + bh - m - 3, bw - m * 2, 3);
    }
  }
  for (let i = 0; i < 2600; i++) {
    const x = r() * S, y = r() * S, s = r() * 2.2;
    g.fillStyle = r() < 0.5 ? 'rgba(40,35,50,0.25)' : 'rgba(255,250,240,0.18)';
    g.fillRect(x, y, s, s);
    bg.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.2)';
    bg.fillRect(x, y, s, s);
  }
  return { map: toTex(c), bump: toTex(bc, false) };
}

// 유리(수정 창): 마름모 납땜 격자 + 사선 반사 줄
export function glassTextures() {
  const S = 256;
  const [c, g] = canvas(S);
  g.fillStyle = 'rgba(150,215,235,0.55)';
  g.fillRect(0, 0, S, S);
  // 사선 반사
  const grad = g.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0.0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0)');
  grad.addColorStop(0.32, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.36, 'rgba(255,255,255,0)');
  grad.addColorStop(0.44, 'rgba(255,255,255,0)');
  grad.addColorStop(0.46, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.48, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  // 마름모 격자 (납땜 테두리)
  g.strokeStyle = 'rgba(40,50,70,0.95)';
  g.lineWidth = 6;
  const n = 2;
  for (let i = -n; i <= n * 2; i++) {
    g.beginPath(); g.moveTo(i * (S / n), 0); g.lineTo(i * (S / n) + S, S); g.stroke();
    g.beginPath(); g.moveTo(i * (S / n), 0); g.lineTo(i * (S / n) - S, S); g.stroke();
  }
  g.strokeStyle = 'rgba(220,245,255,0.6)';
  g.lineWidth = 1.5;
  for (let i = -n; i <= n * 2; i++) {
    g.beginPath(); g.moveTo(i * (S / n) + 4, 0); g.lineTo(i * (S / n) + S + 4, S); g.stroke();
  }
  // 테두리
  g.strokeStyle = 'rgba(30,40,60,1)';
  g.lineWidth = 10;
  g.strokeRect(0, 0, S, S);
  return { map: toTex(c) };
}

// 땅: 마른 풀밭
export function grassTexture() {
  const S = 512;
  const [c, g] = canvas(S);
  const r = mulberry(3);
  g.fillStyle = '#8c7a45';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 120; i++) {
    const x = r() * S, y = r() * S, rad = 20 + r() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const col = r() < 0.5 ? '120,110,55' : '150,120,60';
    gr.addColorStop(0, `rgba(${col},0.45)`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      g.save(); g.translate(ox, oy); g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore();
    }
  }
  for (let i = 0; i < 9000; i++) {
    const x = r() * S, y = r() * S, h = 2 + r() * 6;
    const l = r();
    g.strokeStyle = l < 0.4 ? 'rgba(90,80,35,0.6)' : l < 0.8 ? 'rgba(185,160,90,0.5)' : 'rgba(230,190,110,0.5)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - h); g.stroke();
  }
  return toTex(c);
}

// 절벽 바위: 가로 지층
export function rockTexture() {
  const S = 256;
  const [c, g] = canvas(S);
  const r = mulberry(19);
  g.fillStyle = '#7a5a4e';
  g.fillRect(0, 0, S, S);
  let y = 0;
  while (y < S) {
    const h = 6 + r() * 22;
    const l = 90 + r() * 50;
    g.fillStyle = `rgb(${l + 30},${l},${l - 8})`;
    g.fillRect(0, y, S, h);
    g.fillStyle = 'rgba(40,25,30,0.35)';
    g.fillRect(0, y + h - 2, S, 2);
    y += h;
  }
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(30,20,30,0.2)' : 'rgba(255,230,200,0.12)';
    g.fillRect(r() * S, r() * S, 2, 2);
  }
  return toTex(c);
}

// 깃발 천: 빨강 바탕 + 흰 줄 + 방패 문양 (색 + 무늬)
export function flagTexture() {
  const [c, g] = canvas(128, 80);
  g.fillStyle = '#c8283a';
  g.fillRect(0, 0, 128, 80);
  g.fillStyle = '#f4ead8';
  g.fillRect(0, 34, 128, 12);
  g.fillStyle = '#f4ead8';
  g.beginPath();
  g.moveTo(52, 14); g.lineTo(76, 14); g.lineTo(76, 40); g.lineTo(64, 56); g.lineTo(52, 40); g.closePath();
  g.fill();
  g.fillStyle = '#c8283a';
  g.beginPath();
  g.moveTo(57, 19); g.lineTo(71, 19); g.lineTo(71, 38); g.lineTo(64, 49); g.lineTo(57, 38); g.closePath();
  g.fill();
  return toTex(c, true, false);
}

// 부드러운 원 (파티클)
export function softDotTexture() {
  const [c, g] = canvas(64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return toTex(c, false, false);
}
