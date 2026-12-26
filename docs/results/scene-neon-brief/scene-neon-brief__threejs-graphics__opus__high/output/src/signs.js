// 네온/라이트박스 간판 텍스처 (캔버스에 한국어 글자를 직접 그림)
import * as THREE from 'three';

export const FONT = '"Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", "Nanum Gothic", sans-serif';

export async function loadFonts(sampleText) {
  if (!document.fonts || !document.fonts.load) return;
  const jobs = Promise.all([
    document.fonts.load(`900 64px "Noto Sans KR"`, sampleText),
    document.fonts.load(`700 64px "Noto Sans KR"`, sampleText),
  ]);
  const timeout = new Promise((r) => setTimeout(r, 4000));
  try { await Promise.race([jobs, timeout]); } catch (e) { /* 시스템 폰트로 대체 */ }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function whiten(hex, k) {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color(1, 1, 1), k);
  return '#' + c.getHexString();
}

// 네온관 3겹 스트로크: 넓은 헤일로 → 유리관 색 → 거의 흰 코어
function neonStroke(ctx, color, lw, draw) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = lw * 4;
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw * 2.4;
  draw('stroke');
  ctx.globalAlpha = 1;
  ctx.shadowBlur = lw * 1.5;
  ctx.lineWidth = lw;
  draw('stroke');
  ctx.shadowBlur = 0;
  ctx.strokeStyle = whiten(color, 0.75);
  ctx.lineWidth = lw * 0.38;
  draw('stroke');
  ctx.restore();
}

/**
 * spec: { text, vertical, color, style: 'neon' | 'box' | 'boxInv', px: [w,h], sub }
 */
export function makeSignTexture(spec) {
  const [W, H] = spec.px;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const col = spec.color;

  // 배경 패널
  if (spec.style === 'box') {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, whiten(col, 0.05)); g.addColorStop(0.5, whiten(col, 0.35)); g.addColorStop(1, whiten(col, 0.05));
    ctx.fillStyle = '#050407'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = g; roundRect(ctx, W * 0.05, H * 0.02, W * 0.9, H * 0.96, W * 0.06); ctx.fill();
  } else {
    ctx.fillStyle = '#040306';
    ctx.fillRect(0, 0, W, H);
    // 패널 테두리 네온
    neonStroke(ctx, col, Math.max(4, W * 0.018), () => { roundRect(ctx, W * 0.07, H * 0.025, W * 0.86, H * 0.95, W * 0.08); ctx.stroke(); });
  }

  const chars = [...spec.text];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const drawText = (mode) => {
    if (spec.vertical) {
      const units = chars.map((c) => (c === ' ' ? 0.45 : 1));
      const total = units.reduce((a, b) => a + b, 0);
      const fs = Math.min(W * 0.62, (H * 0.84) / total);
      ctx.font = `900 ${fs}px ${FONT}`;
      let y = H * 0.5 - (total * fs) / 2;
      chars.forEach((c, i) => {
        const u = units[i];
        if (c !== ' ') {
          if (mode === 'stroke') ctx.strokeText(c, W / 2, y + (u * fs) / 2);
          else ctx.fillText(c, W / 2, y + (u * fs) / 2);
        }
        y += u * fs;
      });
    } else {
      const fs = Math.min(H * 0.6, (W * 0.86) / Math.max(1, chars.length * 0.95));
      ctx.font = `900 ${fs}px ${FONT}`;
      if (mode === 'stroke') ctx.strokeText(spec.text, W / 2, H * 0.53);
      else ctx.fillText(spec.text, W / 2, H * 0.53);
    }
  };

  if (spec.style === 'box') {
    ctx.fillStyle = '#0a0608';
    drawText('fill');
  } else {
    neonStroke(ctx, col, Math.max(3, W * 0.014), drawText);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

// 홀로그램 광고 텍스처
export function makeHologramTexture() {
  const W = 512, H = 1024;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // 기하 엠블럼: 동심원 + 눈 모양
  ctx.strokeStyle = '#8ff'; ctx.lineWidth = 6;
  ctx.shadowColor = '#4ff'; ctx.shadowBlur = 20;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(W / 2, 270, 70 + i * 38, 0, Math.PI * 2); ctx.globalAlpha = 1 - i * 0.2; ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.ellipse(W / 2, 270, 150, 62, 0, 0, Math.PI * 2); ctx.lineWidth = 9; ctx.stroke();
  ctx.fillStyle = '#cff'; ctx.beginPath(); ctx.arc(W / 2, 270, 34, 0, Math.PI * 2); ctx.fill();
  ctx.font = `900 120px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#dff';
  ['몽', '환', '제', '약'].forEach((c, i) => ctx.fillText(c, W / 2, 520 + i * 118));
  ctx.font = `700 34px ${FONT}`;
  ctx.fillStyle = '#9ef';
  ctx.fillText('잃어버린 꿈, 다시 팝니다', W / 2, 990);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 셔터/실외기/자판기용 절차적 텍스처
export function makeShutterTexture(rnd) {
  const W = 256, H = 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#5a5d62'; ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 8) {
    ctx.fillStyle = '#3a3c40'; ctx.fillRect(0, y, W, 2);
    ctx.fillStyle = '#74777c'; ctx.fillRect(0, y + 3, W, 1);
  }
  // 녹, 얼룩, 낙서
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(${60 + rnd() * 50},${35 + rnd() * 20},20,${0.08 + rnd() * 0.15})`;
    ctx.fillRect(rnd() * W, rnd() * H * 0.3 + H * 0.7 * rnd(), 2 + rnd() * 6, 10 + rnd() * 60);
  }
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  const tags = ['#d23a7a', '#2fb8c8', '#e8e0d0'];
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = tags[k]; ctx.globalAlpha = 0.55;
    ctx.beginPath();
    let x = 30 + rnd() * 150, y = 120 + rnd() * 90;
    ctx.moveTo(x, y);
    for (let i = 0; i < 6; i++) { x += 10 + rnd() * 20; y += (rnd() - 0.5) * 50; ctx.quadraticCurveTo(x - 10, y - 30 * rnd(), x, y); }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeGrilleTexture() {
  const W = 128, H = 128;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#8a8c88'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2a2b2c';
  ctx.beginPath(); ctx.arc(W * 0.62, H / 2, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6a6c6a'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(W * 0.62, H / 2, 8 + i * 3.2, 0, Math.PI * 2); ctx.stroke(); }
  for (let y = 10; y < H - 10; y += 7) { ctx.fillStyle = '#555'; ctx.fillRect(8, y, 22, 3); }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,25,10,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeVendingTexture() {
  const W = 256, H = 512;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#0c1a26'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#bfe8ff'; ctx.fillRect(14, 60, W - 28, 300);
  const cols = ['#e23', '#2ae', '#fc2', '#3c6', '#e6e', '#fff'];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    ctx.fillStyle = cols[(r * 3 + c) % cols.length];
    ctx.fillRect(24 + c * 36, 80 + r * 70, 22, 50);
  }
  ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#7ff';
  ctx.fillText('음료', W / 2, 40);
  ctx.fillStyle = '#123'; ctx.fillRect(20, 380, W - 40, 100);
  ctx.fillStyle = '#f44'; ctx.font = `700 26px ${FONT}`; ctx.fillText('품절', W / 2, 440);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 가게 실내: 균일한 발광판 대신 천장 조명 그라디언트 + 선반/카운터 실루엣
export function makeInteriorTexture(rnd, hex) {
  const W = 256, H = 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, hex); g.addColorStop(0.5, '#3a2c26'); g.addColorStop(1, '#0d0a09');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(W * 0.5, H * 0.15, 5, W * 0.5, H * 0.2, W * 0.7);
  rg.addColorStop(0, 'rgba(255,255,255,0.5)'); rg.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  ctx.filter = 'blur(5px)';
  ctx.fillStyle = 'rgba(10,8,8,0.8)';
  for (let y = 70; y < 190; y += 34) ctx.fillRect(10, y, W * 0.42, 6);
  for (let i = 0; i < 18; i++) ctx.fillRect(14 + rnd() * W * 0.38, 40 + Math.floor(rnd() * 4) * 34 + 6, 6 + rnd() * 8, 22 + rnd() * 6);
  ctx.fillRect(W * 0.55, H * 0.62, W * 0.45, H * 0.38);
  // 사람 실루엣 하나
  ctx.beginPath(); ctx.arc(W * 0.7, H * 0.44, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(W * 0.7 - 20, H * 0.5, 40, 70);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
