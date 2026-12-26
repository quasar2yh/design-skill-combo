// 캔버스로 직접 그리는 절차적 텍스처 (외부 이미지 에셋 없음)
import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finish(c, repeat = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function stoneTexture() {
  const [c, g] = canvas(256, 256);
  const r = rand(7);
  g.fillStyle = '#9a948a';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = 120 + r() * 70;
    g.fillStyle = `rgba(${v},${v - 4},${v - 12},${0.25 + r() * 0.3})`;
    const s = 1 + r() * 4;
    g.fillRect(r() * 256, r() * 256, s, s);
  }
  // 이끼 얼룩
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(90,110,60,${0.06 + r() * 0.08})`;
    g.beginPath();
    g.arc(r() * 256, r() * 256, 6 + r() * 20, 0, Math.PI * 2);
    g.fill();
  }
  // 모서리 줄눈
  g.strokeStyle = 'rgba(50,45,40,0.55)';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 250, 250);
  g.strokeStyle = 'rgba(255,250,235,0.18)';
  g.lineWidth = 2;
  g.strokeRect(8, 8, 240, 240);
  // 금
  g.strokeStyle = 'rgba(40,36,32,0.35)';
  g.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    let x = r() * 256, y = r() * 256;
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); }
    g.stroke();
  }
  return finish(c);
}

export function woodTexture() {
  const [c, g] = canvas(128, 256);
  const r = rand(3);
  g.fillStyle = '#8a5a32';
  g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 60; i++) {
    const x = r() * 128;
    g.strokeStyle = `rgba(${60 + r() * 40},${35 + r() * 20},${15},${0.25 + r() * 0.35})`;
    g.lineWidth = 0.5 + r() * 2;
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + (r() - 0.5) * 12, 80, x + (r() - 0.5) * 12, 170, x + (r() - 0.5) * 8, 256);
    g.stroke();
  }
  g.strokeStyle = 'rgba(40,22,10,0.6)';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 124, 252);
  return finish(c);
}

export function grassTexture() {
  const [c, g] = canvas(512, 512);
  const r = rand(11);
  g.fillStyle = '#5f7f3a';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(${70 + r() * 40},${100 + r() * 50},${40 + r() * 20},0.12)`;
    g.beginPath();
    g.arc(r() * 512, r() * 512, 20 + r() * 70, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 9000; i++) {
    const v = r();
    g.strokeStyle = v < 0.5 ? `rgba(120,150,70,0.45)` : `rgba(55,80,35,0.45)`;
    g.lineWidth = 1;
    const x = r() * 512, y = r() * 512;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 3, y - 2 - r() * 4);
    g.stroke();
  }
  return finish(c, 40);
}

export function dirtTexture() {
  const [c, g] = canvas(256, 256);
  const r = rand(19);
  g.fillStyle = '#7d6647';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const v = 90 + r() * 70;
    g.fillStyle = `rgba(${v},${v * 0.8},${v * 0.55},0.35)`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
  return finish(c, 6);
}

export function flagTexture(color, emblem) {
  const [c, g] = canvas(256, 160);
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 160);
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.fillRect(0, 140, 256, 20);
  g.fillStyle = emblem;
  // 방패 문양
  g.beginPath();
  g.moveTo(98, 34); g.lineTo(158, 34); g.lineTo(158, 80);
  g.quadraticCurveTo(158, 118, 128, 130);
  g.quadraticCurveTo(98, 118, 98, 80);
  g.closePath();
  g.fill();
  g.fillStyle = color;
  g.fillRect(124, 44, 8, 70);
  g.fillRect(108, 64, 40, 8);
  // 삼각 끝 장식
  g.fillStyle = emblem;
  for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 4, 4, 18, 8);
  return finish(c, 1);
}

export function radialFade() {
  const [c, g] = canvas(128, 128);
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, '#fff');
  grd.addColorStop(0.6, '#eee');
  grd.addColorStop(1, '#000');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function softDot() {
  const [c, g] = canvas(64, 64);
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.45, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
