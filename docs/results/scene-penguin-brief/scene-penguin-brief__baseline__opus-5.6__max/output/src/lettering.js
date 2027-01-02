// 만화 효과음 글자. 소리가 없는 장면이라 "꼬르륵", "첨벙!" 같은 글자가 소리를 대신한다.
import * as THREE from 'three';
import { clamp, ease } from './anim.js';
import { GLYPHS, UNITS_PER_EM } from './glyphs.js';

const paths = new Map();
const glyphPath = (ch) => {
  if (!paths.has(ch)) paths.set(ch, new Path2D(GLYPHS[ch].d));
  return paths.get(ch);
};

/** 2D 캔버스에 한 줄 쓰기 (가운데 정렬, y 는 글자 아랫선) */
export function drawText(c, text, cx, y, size, { fill }) {
  const k = size / UNITS_PER_EM;
  const width = [...text].reduce((w, ch) => w + GLYPHS[ch].adv, 0) * k;
  let x = cx - width / 2;
  c.fillStyle = fill;
  for (const ch of text) {
    c.save();
    c.translate(x, y);
    c.scale(k, -k);
    c.fill(glyphPath(ch));
    c.restore();
    x += GLYPHS[ch].adv * k;
  }
}

const TEX = 384;

function letterTexture(ch, { top, bottom, ink }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TEX;
  const c = canvas.getContext('2d');
  const [x0, y0, x1, y1] = GLYPHS[ch].box;
  const k = 0.27;
  const place = (dx = 0, dy = 0) => {
    c.setTransform(k, 0, 0, -k, TEX / 2 - ((x0 + x1) / 2) * k + dx, TEX / 2 + ((y0 + y1) / 2) * k + dy);
  };
  const p = glyphPath(ch);
  c.lineJoin = c.lineCap = 'round';
  // 흰 테두리 → 남색 잉크(살짝 아래로 두께) → 색 → 윗면 반짝임
  place();
  c.strokeStyle = '#ffffff';
  c.lineWidth = 215;
  c.stroke(p);
  place(0, 7);
  c.stroke(p);
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.lineWidth = 128;
  place(0, 9);
  c.stroke(p);
  place();
  c.stroke(p);
  const g = c.createLinearGradient(0, y1, 0, y0);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fill(p);
  c.save();
  c.clip(p);
  c.globalAlpha = 0.5;
  c.strokeStyle = '#ffffff';
  c.lineWidth = 34;
  place(3, 5);
  c.stroke(p);
  place();
  c.globalAlpha = 1;
  c.fillStyle = g;
  c.lineWidth = 0;
  c.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const plane = new THREE.PlaneGeometry(TEX / (UNITS_PER_EM * 0.27), TEX / (UNITS_PER_EM * 0.27));

/**
 * 튀어나오는 글자 묶음.
 *  in/out : 나타나고 사라지는 시각, stagger : 글자 사이 시간차
 *  size   : 글자 한 자의 세계 좌표 높이
 *  jitter : 떨림 세기 (꼬르륵은 배와 함께 떨린다)
 */
export function createWord(text, { in: t0, out: t1, size, colors, ink = '#26305c', stagger = 0.07, tilt = [], rise = [], gap = 0.88, jitter = 0, jitterHz = 9, pop = 'elastic' }) {
  const group = new THREE.Group();
  group.renderOrder = 60;
  const chars = [...text];
  const adv = chars.map((ch) => (GLYPHS[ch].adv / UNITS_PER_EM) * gap);
  const total = adv.reduce((a, b) => a + b, 0);
  let x = -total / 2;
  const letters = chars.map((ch, i) => {
    const mat = new THREE.MeshBasicMaterial({
      map: letterTexture(ch, { top: colors[0], bottom: colors[1], ink }),
      transparent: true,
      depthTest: false,
      depthWrite: false,
      fog: false,
    });
    const m = new THREE.Mesh(plane, mat);
    m.renderOrder = 60 + i;
    const home = new THREE.Vector3(x + adv[i] / 2, rise[i] ?? 0, 0);
    x += adv[i];
    group.add(m);
    return { m, home, tilt: tilt[i] ?? 0 };
  });

  function update(t, position, camera, grow = 1) {
    group.visible = t >= t0 && t < t1 + 0.35;
    if (!group.visible) return;
    group.position.copy(position);
    group.quaternion.copy(camera.quaternion);
    group.scale.setScalar(size * grow);
    letters.forEach(({ m, home, tilt: z }, i) => {
      const a = t - t0 - i * stagger;
      const b = t - t1 - i * 0.035;
      const show = a <= 0 ? 0 : ease[pop](clamp(a / 0.5));
      const hide = b <= 0 ? 1 : 1 - ease.inBack(clamp(b / 0.2));
      const s = Math.max(0, show * hide);
      m.visible = s > 0.01;
      const shake = jitter * Math.sin((t * jitterHz + i * 0.37) * Math.PI * 2);
      m.position.set(home.x, home.y + shake * 0.06 + clamp(a) * 0.05, 0);
      m.rotation.z = z + shake * 0.1;
      m.scale.setScalar(s);
    });
  }
  return { group, update };
}
