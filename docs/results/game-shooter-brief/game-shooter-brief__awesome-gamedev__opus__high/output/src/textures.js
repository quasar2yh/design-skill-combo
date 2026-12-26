// 런타임 캔버스로 만드는 절차적 텍스처 — 이미지 파일을 쓰지 않는다.
import * as THREE from 'three';

export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 구멍(파손 부위) 외곽선: 고정 시드로 매번 같은 모양
export function breachOutline(b, seed) {
  const R = seeded(seed);
  const pts = [];
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = b.r * (0.78 + R() * 0.42);
    pts.push([b.x + Math.cos(a) * rr, b.z + Math.sin(a) * rr]);
  }
  return pts;
}

export function makeFloorTextures({ W, D, PPU, breaches, hatches, AX, AZ }) {
  const cw = W * PPU, ch = D * PPU;
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  const e = document.createElement('canvas');
  e.width = cw / 2; e.height = ch / 2;
  const ge = e.getContext('2d');
  ge.scale(0.5, 0.5);
  const R = seeded(77);
  const X = (x) => (x + W / 2) * PPU;
  const Z = (z) => (z + D / 2) * PPU;

  ge.fillStyle = '#000';
  ge.fillRect(0, 0, cw, ch);

  g.fillStyle = '#161c24';
  g.fillRect(0, 0, cw, ch);

  // 4x4 패널
  const P = 4 * PPU;
  for (let i = 0; i < W / 4; i++) {
    for (let j = 0; j < D / 4; j++) {
      const x = i * P, y = j * P;
      const s = 30 + Math.floor(R() * 14);
      g.fillStyle = `rgb(${s},${s + 5},${s + 12})`;
      g.fillRect(x + 2, y + 2, P - 4, P - 4);
      if (R() < 0.12) {
        // 격자형 그레이팅 패널
        g.fillStyle = '#0c1015';
        g.fillRect(x + 10, y + 10, P - 20, P - 20);
        g.strokeStyle = '#2b333d';
        g.lineWidth = 3;
        for (let k = 18; k < P - 10; k += 12) {
          g.beginPath(); g.moveTo(x + 10, y + k); g.lineTo(x + P - 10, y + k); g.stroke();
        }
      } else {
        // 서브 패널 라인
        g.strokeStyle = 'rgba(0,0,0,0.35)';
        g.lineWidth = 2;
        g.beginPath(); g.moveTo(x + P / 2, y + 6); g.lineTo(x + P / 2, y + P - 6); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.05)';
        g.beginPath(); g.moveTo(x + P / 2 + 2, y + 6); g.lineTo(x + P / 2 + 2, y + P - 6); g.stroke();
      }
      // 베벨
      g.strokeStyle = 'rgba(255,255,255,0.08)';
      g.lineWidth = 2;
      g.strokeRect(x + 3, y + 3, P - 6, P - 6);
      g.strokeStyle = '#07090c';
      g.lineWidth = 3;
      g.strokeRect(x + 0.5, y + 0.5, P - 1, P - 1);
      // 리벳
      g.fillStyle = '#4a5562';
      for (const [rx, ry] of [[8, 8], [P - 8, 8], [8, P - 8], [P - 8, P - 8]]) {
        g.beginPath(); g.arc(x + rx, y + ry, 2.5, 0, Math.PI * 2); g.fill();
      }
    }
  }

  // 오염 얼룩
  for (let i = 0; i < 70; i++) {
    const x = R() * cw, y = R() * ch, r = 20 + R() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(5,6,8,${0.15 + R() * 0.25})`);
    gr.addColorStop(1, 'rgba(5,6,8,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // 긁힌 자국
  g.strokeStyle = 'rgba(200,210,220,0.06)';
  g.lineWidth = 1;
  for (let i = 0; i < 260; i++) {
    const x = R() * cw, y = R() * ch, a = R() * Math.PI, l = 10 + R() * 50;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }

  // 경고 줄무늬
  const stripes = (x0, z0, x1, z1) => {
    const px0 = X(x0), py0 = Z(z0), pw = X(x1) - px0, ph = Z(z1) - py0;
    g.save();
    g.beginPath(); g.rect(px0, py0, pw, ph); g.clip();
    g.fillStyle = '#b8901c';
    g.fillRect(px0, py0, pw, ph);
    g.fillStyle = '#111';
    for (let k = -ph; k < pw + ph; k += 28) {
      g.beginPath();
      g.moveTo(px0 + k, py0); g.lineTo(px0 + k + 14, py0); g.lineTo(px0 + k + 14 - ph, py0 + ph); g.lineTo(px0 + k - ph, py0 + ph);
      g.fill();
    }
    // 바랜 느낌
    g.fillStyle = 'rgba(20,24,30,0.35)';
    for (let k = 0; k < 12; k++) g.fillRect(px0 + R() * pw, py0 + R() * ph, 10 + R() * 40, 4 + R() * 10);
    g.restore();
  };
  const sw = 0.55;
  stripes(-AX - 0.2, -AZ - 0.2, AX + 0.2, -AZ - 0.2 + sw);
  stripes(-AX - 0.2, AZ + 0.2 - sw, AX + 0.2, AZ + 0.2);
  stripes(-AX - 0.2, -AZ, -AX - 0.2 + sw, AZ);
  stripes(AX + 0.2 - sw, -AZ, AX + 0.2, AZ);
  for (const h of hatches) {
    if (h.side === 'n') stripes(h.x - 2, -AZ, h.x + 2, -AZ + 1.4);
    if (h.side === 's') stripes(h.x - 2, AZ - 1.4, h.x + 2, AZ);
    if (h.side === 'w') stripes(-AX, h.z - 2, -AX + 1.4, h.z + 2);
    if (h.side === 'e') stripes(AX - 1.4, h.z - 2, AX, h.z + 2);
  }

  // 바닥 도색: 중앙 원형 표시와 글자
  g.strokeStyle = 'rgba(210,220,230,0.14)';
  g.lineWidth = 10;
  g.beginPath(); g.arc(X(0), Z(0), 5.5 * PPU, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 4;
  g.beginPath(); g.arc(X(0), Z(0), 4.6 * PPU, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(210,220,230,0.12)';
  g.font = `bold ${Math.round(2.2 * PPU)}px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('갑판 07', X(0), Z(-15.2));
  g.save();
  g.translate(X(22), Z(15));
  g.fillStyle = 'rgba(190,60,40,0.16)';
  g.font = `bold ${Math.round(1.1 * PPU)}px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
  g.fillText('출입 통제', 0, 0);
  g.restore();
  // 진행 방향 화살표
  g.fillStyle = 'rgba(210,220,230,0.1)';
  for (const [ax, az, rot] of [[-24, 0, 0], [24, 0, Math.PI], [0, 9, -Math.PI / 2]]) {
    g.save(); g.translate(X(ax), Z(az)); g.rotate(rot);
    g.beginPath(); g.moveTo(-40, -22); g.lineTo(10, -22); g.lineTo(10, -42); g.lineTo(50, 0); g.lineTo(10, 42); g.lineTo(10, 22); g.lineTo(-40, 22); g.fill();
    g.restore();
  }

  // 유도등 (일부 고장)
  for (const zz of [-AZ + 2.2, AZ - 2.2]) {
    for (let x = -AX + 3; x <= AX - 3; x += 2) {
      if (R() < 0.28) continue;
      ge.fillStyle = R() < 0.15 ? '#ff5530' : '#3fd8ff';
      ge.fillRect(X(x) - 7, Z(zz) - 3, 14, 6);
      g.fillStyle = '#0a0d10';
      g.fillRect(X(x) - 9, Z(zz) - 5, 18, 10);
    }
  }

  // 균열
  const crack = (x, y, a, len, w) => {
    g.strokeStyle = '#05070a';
    g.lineWidth = w;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      a += (R() - 0.5) * 1.1;
      x += Math.cos(a) * len / 8; y += Math.sin(a) * len / 8;
      g.lineTo(x, y);
      if (R() < 0.25 && w > 1.5) crack(x, y, a + (R() - 0.5) * 2, len * 0.4, w * 0.6);
    }
    g.stroke();
  };

  // 파손 부위
  for (let bi = 0; bi < breaches.length; bi++) {
    const b = breaches[bi];
    const pts = breachOutline(b, 300 + bi);
    // 그을음
    const gr = g.createRadialGradient(X(b.x), Z(b.z), b.r * PPU * 0.6, X(b.x), Z(b.z), b.r * PPU * 2.6);
    gr.addColorStop(0, 'rgba(8,5,3,0.95)');
    gr.addColorStop(0.5, 'rgba(25,14,8,0.6)');
    gr.addColorStop(1, 'rgba(10,8,6,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(X(b.x), Z(b.z), b.r * PPU * 2.6, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 9; k++) crack(X(b.x), Z(b.z), R() * Math.PI * 2, b.r * PPU * (1.6 + R() * 2.2), 3);
    // 찢어진 금속 테두리
    g.strokeStyle = '#3c3530';
    g.lineWidth = 9;
    g.beginPath();
    pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.closePath(); g.stroke();
    // 달궈진 가장자리 (발광)
    ge.save();
    ge.strokeStyle = '#ff6a1a';
    ge.shadowColor = '#ff4a00';
    ge.shadowBlur = 30;
    ge.lineWidth = 7;
    ge.beginPath();
    pts.forEach(([x, z], i) => (i ? ge.lineTo(X(x), Z(z)) : ge.moveTo(X(x), Z(z))));
    ge.closePath(); ge.stroke();
    ge.restore();
    // 구멍 뚫기 (알파 0)
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.closePath(); g.fill();
    g.restore();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const emissiveMap = new THREE.CanvasTexture(e);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

export function makeCrateTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const R = seeded(5);
  g.fillStyle = '#3d4436';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(0,0,0,${R() * 0.15})`;
    g.fillRect(R() * s, R() * s, R() * 60, R() * 60);
  }
  g.strokeStyle = '#23281f';
  g.lineWidth = 18;
  g.strokeRect(9, 9, s - 18, s - 18);
  g.lineWidth = 14;
  g.beginPath(); g.moveTo(18, 18); g.lineTo(s - 18, s - 18); g.stroke();
  g.strokeStyle = '#59614f';
  g.lineWidth = 3;
  g.strokeRect(20, 20, s - 40, s - 40);
  g.fillStyle = '#c49a2a';
  g.fillRect(s - 70, 26, 40, 14);
  g.fillStyle = 'rgba(230,230,220,0.5)';
  g.font = 'bold 34px "Malgun Gothic",sans-serif';
  g.fillText('화물', 40, s - 40);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeGlowTexture() {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.8)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

export function makeScorchTexture() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const R = seeded(11);
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)');
  gr.addColorStop(0.5, 'rgba(0,0,0,0.5)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(0,0,0,0.6)';
  g.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const a = R() * Math.PI * 2;
    g.beginPath(); g.moveTo(s / 2, s / 2);
    g.lineTo(s / 2 + Math.cos(a) * s * 0.48, s / 2 + Math.sin(a) * s * 0.48);
    g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

export function makePlanetTexture() {
  const w = 512, h = 256;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const R = seeded(3);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    const band = Math.sin(v * 38 + Math.sin(v * 7) * 2) * 0.5 + 0.5;
    const r = 120 + band * 80, gg = 70 + band * 50, b = 50 + band * 30;
    g.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
    g.fillRect(0, y, w, 1);
  }
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(${200 + R() * 55},${150 + R() * 60},${110 + R() * 50},0.12)`;
    g.beginPath();
    g.ellipse(R() * w, R() * h, 10 + R() * 60, 2 + R() * 6, 0, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
