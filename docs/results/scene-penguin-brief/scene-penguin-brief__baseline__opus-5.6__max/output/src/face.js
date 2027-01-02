// 펭귄 표정. 2D 캔버스에 눈, 눈썹, 볼터치를 그려 머리 앞면에 곱하기로 입힌다.
import * as THREE from 'three';
import { TAU } from './anim.js';

const PX = 1024; // 캔버스 1024px = 모델 좌표 1.0
const W = 1024, H = 768;
export const HEAD_Y = 1.06; // 머리 중심 높이
export const FACE_RECT = { x0: -0.5, y0: HEAD_Y - 0.35, w: W / PX, h: H / PX };

const EYE = { x: 0.192, y: HEAD_Y + 0.02, rx: 0.079, ry: 0.112 };
const INK = '#1a2040';

const X = (x) => (x - FACE_RECT.x0) * PX;
const Y = (y) => (FACE_RECT.y0 + FACE_RECT.h - y) * PX;

export function createFace() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  let lastKey = '';

  function star(x, y, r, pinch = 0.32) {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const k = i % 2 ? r * pinch : r;
      c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    c.closePath();
    c.fill();
  }

  /** side: +1 은 펭귄의 왼눈(화면 오른쪽), -1 은 오른눈 */
  function eye(side, p) {
    const rx = EYE.rx * PX, ry = EYE.ry * PX;
    const s = p.eyeS;
    c.save();
    c.translate(X(side * EYE.x), Y(EYE.y + p.eyeY));
    c.scale(s * (p.eyeW ?? 1), s);
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = c.fillStyle = INK;

    if (p.eyeMode === 'open') {
      const open = Math.max(0.04, p.eyeOpen);
      const oval = () => {
        c.beginPath();
        c.ellipse(0, 0, rx, ry * open, 0, 0, TAU);
      };
      // 흰자: 눈동자가 작아질 때만 드러난다
      if (p.pupil < 0.985) {
        oval();
        c.fillStyle = '#ffffff';
        c.fill();
      }
      c.save();
      oval();
      c.clip();
      const pr = Math.max(0.12, p.pupil);
      const px = p.lookX * rx * (1.02 - pr) * 0.92;
      const py = -p.lookY * ry * (1.02 - pr) * 0.92;
      const grad = c.createLinearGradient(0, py - ry * pr, 0, py + ry * pr);
      grad.addColorStop(0, '#141938');
      grad.addColorStop(0.55, '#1b2350');
      grad.addColorStop(1, '#4a63b8');
      c.fillStyle = grad;
      c.beginPath();
      c.ellipse(px, py, rx * pr * 1.01, ry * pr * 1.01, 0, 0, TAU);
      c.fill();
      // 반짝임은 빛 방향이 같으므로 두 눈 모두 왼쪽 위에 둔다. 시선을 따라 조금 움직인다
      const gx = px + p.lookX * rx * 0.16, gy = py - p.lookY * ry * 0.12;
      c.fillStyle = '#ffffff';
      if (p.sparkle > 0.01) {
        const k = p.sparkle;
        star(gx - rx * 0.2 * pr, gy - ry * 0.26 * pr, rx * 0.74 * k);
        star(gx + rx * 0.38 * pr, gy + ry * 0.34 * pr, rx * 0.4 * k);
        c.beginPath();
        c.arc(gx - rx * 0.36 * pr, gy + ry * 0.44 * pr, rx * 0.13 * k, 0, TAU);
        c.fill();
      }
      if (p.sparkle < 0.99) {
        const k = (1 - p.sparkle) * Math.sqrt(pr);
        c.beginPath();
        c.ellipse(gx - rx * 0.3 * pr, gy - ry * 0.4 * pr, rx * 0.33 * k, ry * 0.27 * k, -0.35, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(gx + rx * 0.32 * pr, gy + ry * 0.36 * pr, rx * 0.15 * k, 0, TAU);
        c.fill();
      }
      c.restore();
      if (p.pupil < 0.985) {
        oval();
        c.lineWidth = 15;
        c.strokeStyle = INK;
        c.stroke();
      }
      // 윗눈꺼풀: 배고픔(처짐), 결심(치켜뜸), 졸림을 만든다
      if (p.lid > 0.01) {
        const yLid = -ry * 1.12 + ry * 2.1 * p.lid;
        const slope = p.lidTilt * side * ry * 0.55;
        const at = (x) => yLid + (x / rx) * slope;
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(-rx * 1.5, -ry * 1.5);
        c.lineTo(rx * 1.5, -ry * 1.5);
        c.lineTo(rx * 1.5, at(rx * 1.5));
        c.lineTo(-rx * 1.5, at(-rx * 1.5));
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 15;
        c.beginPath();
        c.moveTo(-rx * 1.06, at(-rx * 1.06));
        c.lineTo(rx * 1.06, at(rx * 1.06));
        c.stroke();
      }
    } else if (p.eyeMode === 'happy') {
      // ^ ^ : 신나서 감은 눈
      c.lineWidth = 19;
      c.beginPath();
      c.moveTo(-rx * 0.98, ry * 0.3);
      c.bezierCurveTo(-rx * 0.6, -ry * 0.62, rx * 0.6, -ry * 0.62, rx * 0.98, ry * 0.3);
      c.stroke();
    } else if (p.eyeMode === 'calm') {
      // ‿ ‿ : 안심하고 감은 눈
      c.lineWidth = 18;
      c.beginPath();
      c.moveTo(-rx * 0.98, -ry * 0.12);
      c.bezierCurveTo(-rx * 0.6, ry * 0.52, rx * 0.6, ry * 0.52, rx * 0.98, -ry * 0.12);
      c.stroke();
    } else if (p.eyeMode === 'squeeze') {
      // > < : 아야
      c.lineWidth = 20;
      c.beginPath();
      c.moveTo(side * rx * 0.85, -ry * 0.55);
      c.lineTo(-side * rx * 0.75, 0);
      c.lineTo(side * rx * 0.85, ry * 0.55);
      c.stroke();
    } else if (p.eyeMode === 'dot') {
      // • • : 머릿속이 하얘진 눈
      c.beginPath();
      c.ellipse(0, 0, rx * 0.3, rx * 0.34, 0, 0, TAU);
      c.fill();
    } else if (p.eyeMode === 'dizzy') {
      c.lineWidth = 13;
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const k = i / 60;
        const a = side * (k * TAU * 2.3 + p.spin);
        c.lineTo(Math.cos(a) * rx * 1.12 * k, Math.sin(a) * rx * 1.12 * k);
      }
      c.stroke();
    }
    c.restore();
  }

  function brow(side, p) {
    if (p.browA < 0.02) return;
    const cx = X(side * (EYE.x + 0.004)), cy = Y(EYE.y + EYE.ry * Math.min(p.eyeS, 1.08) + 0.05 + p.brow * 0.035);
    c.save();
    c.translate(cx, cy);
    c.rotate(side * p.browTilt);
    c.globalAlpha = p.browA;
    c.strokeStyle = INK;
    c.lineWidth = 20;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-44, 5);
    c.quadraticCurveTo(0, -11, 44, 5);
    c.stroke();
    c.restore();
  }

  function draw(p) {
    const key = [
      p.eyeMode, p.eyeOpen, p.eyeS, p.eyeY, p.pupil, p.lookX, p.lookY, p.sparkle, p.lid, p.lidTilt,
      p.brow, p.browTilt, p.browA, p.blush, p.spin,
    ].map((v) => (typeof v === 'number' ? v.toFixed(3) : v)).join();
    if (key === lastKey) return;
    lastKey = key;

    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, W, H);
    for (const side of [-1, 1]) {
      const bx = X(side * 0.33), by = Y(HEAD_Y - 0.14);
      const r = 86;
      const g = c.createRadialGradient(bx, by, r * 0.2, bx, by, r);
      g.addColorStop(0, `rgba(255,132,148,${0.78 * p.blush})`);
      g.addColorStop(0.55, `rgba(255,140,155,${0.5 * p.blush})`);
      g.addColorStop(1, 'rgba(255,150,165,0)');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(bx, by, r, r * 0.72, 0, 0, TAU);
      c.fill();
    }
    for (const side of [-1, 1]) {
      eye(side, p);
      brow(side, p);
    }
    texture.needsUpdate = true;
  }

  return { texture, draw };
}
