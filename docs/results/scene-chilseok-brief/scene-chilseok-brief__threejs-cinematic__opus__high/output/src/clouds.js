// Cloud banks on either shore of the star river: soft lobes with the curled lines of
// traditional Korean auspicious-cloud (unmun) painting, drawn procedurally on canvas.
import * as THREE from 'three';
import { rng, RIVER_Y, BR } from './util.js';
import { riverCenter, FLOW } from './river.js';

function cloudTexture(seed, curls) {
  const W = 512, H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const r = rng(seed);
  const lobes = [];
  const n = 9 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const hump = Math.sin(u * Math.PI);
    const rad = H * (0.13 + 0.17 * hump * (0.7 + r() * 0.5));
    lobes.push({ x: W * (0.1 + 0.8 * u + (r() - 0.5) * 0.06), y: H * 0.66 - rad * (0.45 + r() * 0.35) * hump, r: rad });
  }
  // soft body, rims brighter than the core (silver lining)
  for (const L of lobes) {
    const grd = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
    grd.addColorStop(0, 'rgba(178,186,205,0.62)');
    grd.addColorStop(0.62, 'rgba(208,214,232,0.55)');
    grd.addColorStop(0.86, 'rgba(240,244,255,0.32)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(L.x, L.y, L.r, 0, Math.PI * 2);
    g.fill();
  }
  // a flatter base
  const base = g.createLinearGradient(0, H * 0.5, 0, H * 0.8);
  base.addColorStop(0, 'rgba(190,198,220,0.35)');
  base.addColorStop(1, 'rgba(190,198,220,0)');
  g.fillStyle = base;
  g.beginPath();
  g.ellipse(W / 2, H * 0.64, W * 0.42, H * 0.13, 0, 0, Math.PI * 2);
  g.fill();
  // texture
  for (let i = 0; i < 700; i++) {
    const L = lobes[Math.floor(r() * lobes.length)];
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * L.r * 0.9;
    g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.05})`;
    g.beginPath();
    g.arc(L.x + Math.cos(a) * d, L.y + Math.sin(a) * d, 3 + r() * 12, 0, 7);
    g.fill();
  }
  // unmun curls: a spiral tucked into some lobes, painted like a fine brush line
  if (curls) {
    g.lineCap = 'round';
    for (const L of lobes) {
      if (r() < 0.45) continue;
      const dir = r() < 0.5 ? 1 : -1;
      const cx = L.x + (r() - 0.5) * L.r * 0.3, cy = L.y + L.r * 0.05;
      g.beginPath();
      const turns = 1.25 + r() * 0.5;
      for (let k = 0; k <= 60; k++) {
        const t = k / 60;
        const ang = dir * (t * turns * Math.PI * 2) - Math.PI / 2;
        const rr = L.r * 0.78 * (1 - t * 0.82);
        const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr * 0.92;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.strokeStyle = 'rgba(255,250,236,0.45)';
      g.lineWidth = 2.6;
      g.stroke();
      g.strokeStyle = 'rgba(255,250,236,0.12)';
      g.lineWidth = 7;
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createClouds(U) {
  const group = new THREE.Group();
  const texCurl = [cloudTexture(3, true), cloudTexture(5, true), cloudTexture(9, true)];
  const texSoft = [cloudTexture(13, false), cloudTexture(17, false)];
  const r = rng(31);
  const drifting = [];

  const add = (x, y, z, w, tint, op, tex, drift) => {
    const m = new THREE.SpriteMaterial({ map: tex, color: tint, transparent: true, depthWrite: false, opacity: op, fog: true });
    const s = new THREE.Sprite(m);
    s.position.set(x, y, z);
    s.scale.set(w, w * 0.5, 1);
    group.add(s);
    if (drift) drifting.push({ s, z0: z, x0: x });
    return s;
  };

  // shore banks under each end of the bridge
  for (const side of [-1, 1]) {
    for (let i = 0; i < 46; i++) {
      const x = side * (16.3 + Math.pow(r(), 0.8) * 22);
      const z = (r() - 0.5) * 22 - 2;
      const y = -1.6 - r() * 2.4 + (Math.abs(x) < 22 ? 0.8 : 0);
      const w = 6 + r() * 9;
      const b = 0.15 + r() * 0.08;
      add(x, y, z, w, new THREE.Color(b * 0.92, b * 0.98, b * 1.25), 0.85, texCurl[i % 3]);
    }
    // a few lifted puffs where the bridge meets the shore
    for (let i = 0; i < 7; i++) {
      add(side * (15.6 + r() * 3.2), -0.6 + r() * 0.5, (r() - 0.5) * 5, 3.2 + r() * 2.5, new THREE.Color(0.2, 0.22, 0.32), 0.75, texCurl[(i + 1) % 3]);
    }
  }

  // long cloud shores following the river to the horizon
  for (let i = 0; i < 120; i++) {
    const z = 40 - Math.pow(r(), 0.7) * 620;
    const side = r() < 0.5 ? -1 : 1;
    const hw = 15 + 6 * Math.min(1, Math.max(0, -z / 400));
    const x = riverCenter(z) + side * (hw * 1.25 + r() * 30);
    const y = RIVER_Y + 1.5 + r() * 5;
    const w = 16 + r() * 34;
    const b = 0.08 + r() * 0.06;
    add(x, y, z, w, new THREE.Color(b * 0.9, b, b * 1.35), 0.7, r() < 0.5 ? texCurl[i % 3] : texSoft[i % 2], true);
  }
  // thin veils drifting over the current, below the bridge
  for (let i = 0; i < 26; i++) {
    const z = 20 - r() * 160;
    const x = riverCenter(z) + (r() - 0.5) * 34;
    const s = add(x, RIVER_Y + 1.2 + r() * 2.0, z, 18 + r() * 20, new THREE.Color(0.32, 0.4, 0.72), 0.07, texSoft[i % 2], true);
    s.material.blending = THREE.AdditiveBlending;
  }

  return {
    group,
    update(T) {
      for (const d of drifting) {
        d.s.position.z = d.z0 + T * FLOW * 0.55;
      }
    },
  };
}

export { cloudTexture };
