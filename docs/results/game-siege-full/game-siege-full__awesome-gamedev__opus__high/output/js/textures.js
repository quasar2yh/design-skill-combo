// 캔버스로 그리는 절차적 텍스처. 색약 접근성을 위해 재질마다 무늬가 다르다:
// 나무 = 길쭉한 나뭇결, 돌 = 벽돌 줄눈, 유리 = 납 테두리 격자 + 대각선 반사.
import * as THREE from 'three';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function finish(c, srgb = true, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export function woodTextures() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const [bc, bg] = canvas(S, S);
  const r = rng(11);
  g.fillStyle = '#b07a44'; g.fillRect(0, 0, S, S);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);
  // 판자 4장 (가로 방향 = 나뭇결 방향)
  const boards = 4, bh = S / boards;
  for (let i = 0; i < boards; i++) {
    const tone = 0.85 + r() * 0.3;
    g.fillStyle = `rgba(${Math.floor(150 * tone)},${Math.floor(98 * tone)},${Math.floor(52 * tone)},1)`;
    g.fillRect(0, i * bh, S, bh);
    // 나뭇결
    for (let k = 0; k < 34; k++) {
      const y0 = i * bh + r() * bh;
      const amp = 2 + r() * 5, freq = 0.006 + r() * 0.012, ph = r() * 6.28;
      const dark = r() < 0.6;
      g.strokeStyle = dark ? `rgba(70,38,16,${0.18 + r() * 0.3})` : `rgba(235,190,130,${0.10 + r() * 0.15})`;
      g.lineWidth = 0.8 + r() * 2.2;
      bg.strokeStyle = dark ? 'rgba(40,40,40,0.5)' : 'rgba(200,200,200,0.3)';
      bg.lineWidth = g.lineWidth;
      g.beginPath(); bg.beginPath();
      for (let x = 0; x <= S; x += 8) {
        const yy = y0 + Math.sin(x * freq + ph) * amp;
        if (x === 0) { g.moveTo(x, yy); bg.moveTo(x, yy); } else { g.lineTo(x, yy); bg.lineTo(x, yy); }
      }
      g.stroke(); bg.stroke();
    }
    // 옹이
    if (r() < 0.8) {
      const kx = r() * S, ky = i * bh + bh * (0.3 + r() * 0.4);
      for (let ring = 5; ring > 0; ring--) {
        g.strokeStyle = `rgba(60,30,12,${0.25 + ring * 0.06})`;
        g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(kx, ky, ring * 5, ring * 2.2, 0, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = 'rgba(50,24,8,0.8)';
      g.beginPath(); g.ellipse(kx, ky, 4, 2, 0, 0, Math.PI * 2); g.fill();
    }
    // 판자 이음새 (진한 홈)
    g.fillStyle = 'rgba(45,22,8,0.9)'; g.fillRect(0, i * bh, S, 3);
    bg.fillStyle = '#101010'; bg.fillRect(0, i * bh, S, 4);
    // 못 자국
    g.fillStyle = 'rgba(40,40,45,0.9)';
    for (const nx of [24, S - 24]) { g.beginPath(); g.arc(nx, i * bh + bh / 2, 4, 0, 7); g.fill(); }
  }
  return { map: finish(c), bump: finish(bc, false) };
}

export function stoneTextures() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const [bc, bg] = canvas(S, S);
  const r = rng(23);
  // 줄눈 (밝은 회반죽)
  g.fillStyle = '#d6cfc2'; g.fillRect(0, 0, S, S);
  bg.fillStyle = '#202020'; bg.fillRect(0, 0, S, S);
  const rows = 4, cols = 2, bh = S / rows, bw = S / cols, m = 9;
  for (let row = 0; row < rows; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let col = -1; col <= cols; col++) {
      const x = col * bw + off, y = row * bh;
      const t = 0.78 + r() * 0.3;
      g.fillStyle = `rgb(${Math.floor(132 * t)},${Math.floor(128 * t)},${Math.floor(136 * t)})`;
      g.fillRect(x + m / 2, y + m / 2, bw - m, bh - m);
      bg.fillStyle = '#b0b0b0'; bg.fillRect(x + m / 2, y + m / 2, bw - m, bh - m);
      // 깎인 모서리 하이라이트/그늘
      g.fillStyle = 'rgba(255,240,220,0.18)'; g.fillRect(x + m / 2, y + m / 2, bw - m, 5);
      g.fillStyle = 'rgba(30,20,40,0.25)'; g.fillRect(x + m / 2, y + bh - m / 2 - 6, bw - m, 6);
      // 점무늬
      for (let k = 0; k < 140; k++) {
        const sx = x + m / 2 + r() * (bw - m), sy = y + m / 2 + r() * (bh - m);
        const l = r() < 0.5;
        g.fillStyle = l ? 'rgba(220,215,225,0.25)' : 'rgba(40,35,50,0.3)';
        g.fillRect(sx, sy, 1 + r() * 3, 1 + r() * 3);
        bg.fillStyle = l ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)';
        bg.fillRect(sx, sy, 2, 2);
      }
      // 금
      if (r() < 0.4) {
        g.strokeStyle = 'rgba(35,30,45,0.55)'; g.lineWidth = 1.5;
        g.beginPath();
        let cx = x + bw * (0.2 + r() * 0.6), cy = y + m;
        g.moveTo(cx, cy);
        for (let s = 0; s < 5; s++) { cx += (r() - 0.5) * 30; cy += bh / 6; g.lineTo(cx, cy); }
        g.stroke();
      }
    }
  }
  return { map: finish(c), bump: finish(bc, false) };
}

export function glassTexture() {
  const S = 256;
  const [c, g] = canvas(S, S);
  g.fillStyle = '#a8dcf0'; g.fillRect(0, 0, S, S);
  // 내부 결정 얼룩
  const r = rng(5);
  for (let k = 0; k < 30; k++) {
    g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`;
    g.beginPath(); g.arc(r() * S, r() * S, 10 + r() * 40, 0, 7); g.fill();
  }
  // 대각선 반사 줄무늬
  g.save();
  g.translate(S / 2, S / 2); g.rotate(-Math.PI / 4); g.translate(-S, -S);
  for (const [o, w, a] of [[150, 26, 0.55], [196, 9, 0.6], [330, 16, 0.4], [370, 5, 0.5]]) {
    g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(0, o, S * 2, w);
  }
  g.restore();
  // 납 테두리 (격자)
  g.strokeStyle = '#3c4656'; g.lineWidth = 10; g.strokeRect(0, 0, S, S);
  g.lineWidth = 4; g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.moveTo(0, S / 2); g.lineTo(S, S / 2); g.stroke();
  return finish(c);
}

export function grassTexture() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(77);
  g.fillStyle = '#8b7a3c'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 90; k++) {
    g.fillStyle = `rgba(${90 + r() * 60},${80 + r() * 50},${30 + r() * 20},0.25)`;
    g.beginPath(); g.arc(r() * S, r() * S, 20 + r() * 60, 0, 7); g.fill();
  }
  for (let k = 0; k < 5000; k++) {
    const x = r() * S, y = r() * S, l = 3 + r() * 9;
    const t = r();
    g.strokeStyle = t < 0.5 ? `rgba(196,160,80,${0.3 + r() * 0.4})` : t < 0.8 ? `rgba(110,110,50,0.4)` : 'rgba(70,55,30,0.4)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - l); g.stroke();
  }
  return finish(c);
}

export function rockTexture() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(91);
  g.fillStyle = '#7c6460'; g.fillRect(0, 0, S, S);
  // 지층 띠
  let y = 0;
  while (y < S) {
    const h = 10 + r() * 40;
    const t = 0.75 + r() * 0.4;
    g.fillStyle = `rgb(${Math.floor(140 * t)},${Math.floor(104 * t)},${Math.floor(96 * t)})`;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= S; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + y) * 4);
    g.lineTo(S, y + h); g.lineTo(0, y + h); g.fill();
    g.fillStyle = 'rgba(40,25,40,0.35)'; g.fillRect(0, y + h - 2, S, 2);
    y += h;
  }
  for (let k = 0; k < 2500; k++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,230,210,0.12)' : 'rgba(30,20,30,0.18)';
    g.fillRect(r() * S, r() * S, 2, 2);
  }
  return finish(c);
}

// 둥근 점 텍스처 (먼지 파티클용, 알파)
export function softDotTexture() {
  const S = 64;
  const [c, g] = canvas(S, S);
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return finish(c, false, false);
}

// 깃발 천: 진홍 바탕 + 금색 성 문장 (색 대신 모양으로도 식별)
export function flagTexture() {
  const W = 128, H = 80;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#9b1f3a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f2c14e';
  g.fillRect(0, 0, W, 6); g.fillRect(0, H - 6, W, 6);
  // 성 모양 문장
  g.fillRect(44, 30, 40, 28);
  for (let i = 0; i < 5; i++) if (i % 2 === 0) g.fillRect(44 + i * 8, 22, 8, 8);
  g.fillStyle = '#9b1f3a'; g.fillRect(58, 44, 12, 14);
  return finish(c, true, false);
}
