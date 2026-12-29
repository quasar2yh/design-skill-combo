import * as THREE from 'three';
import { createRng } from '../sim/rng';
import { tileFbm, tileNoise } from './noise';

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number): number => {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

function dataTexture(data: Uint8Array<ArrayBuffer>, width: number, height: number, srgb: boolean): THREE.DataTexture {
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** 공용 노이즈. R·G: 큰 얼룩, B: 잔결, A: 점 노이즈 */
export function createNoiseTexture(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const rng = createRng(77);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const v = y / size;
      const i = (y * size + x) * 4;
      data[i] = clamp01(tileFbm(u * 6, v * 6, 6, 6, 4) * 1.5 - 0.25) * 255;
      data[i + 1] = clamp01(tileFbm(u * 8 + 3.7, v * 8 + 1.9, 8, 8, 4) * 1.5 - 0.25) * 255;
      data[i + 2] = clamp01(tileFbm(u * 32, v * 32, 32, 32, 3) * 1.4 - 0.2) * 255;
      data[i + 3] = rng() * 255;
    }
  }
  return dataTexture(data, size, size, false);
}

/** 기울기 텍스처에 담는 범위. 셰이더에서 (값 - 0.5)에 곱해 되돌린다. */
export const RELIEF_RANGE = { stone: 3, grain: 300 };

/**
 * 공용 노이즈의 기울기. R·G: 돌의 굴곡, B·A: 나뭇결. 셰이더가 법선을 기울이는 데 쓴다.
 * 화면 미분으로 구하면 가까이에서 2×2 픽셀로 깨져 보인다. 미리 구우면 매끈하고, 멀어지면 밉맵이 눌러 준다.
 */
export function createReliefTexture(noise: THREE.DataTexture): THREE.DataTexture {
  const { data: source, width, height } = noise.image as { data: Uint8Array; width: number; height: number };
  const data = new Uint8Array(width * height * 4);
  const at = (x: number, y: number, channel: number): number => source[(((y + height) % height) * width + ((x + width) % width)) * 4 + channel] / 255;
  // 돌: 큰 굴곡 5cm(G) + 잔 알갱이 1.1cm(B). 가로세로 0.89m마다 되풀이된다.
  const stone = (x: number, y: number): number => (at(x, y, 1) * 0.05 + at(x, y, 2) * 0.011) * 1.122;
  const grain = (x: number, y: number): number => at(x, y, 2);
  const slope = (f: (x: number, y: number) => number, x: number, y: number, dx: number, dy: number): number =>
    (f(x + dx, y + dy) - f(x - dx, y - dy)) * 0.5 * (dx ? width : height);
  const pack = (v: number, range: number): number => clamp01(v / range + 0.5) * 255;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      data[i] = pack(slope(stone, x, y, 1, 0), RELIEF_RANGE.stone);
      data[i + 1] = pack(slope(stone, x, y, 0, 1), RELIEF_RANGE.stone);
      data[i + 2] = pack(slope(grain, x, y, 1, 0), RELIEF_RANGE.grain);
      data[i + 3] = pack(slope(grain, x, y, 0, 1), RELIEF_RANGE.grain);
    }
  }
  return dataTexture(data, width, height, false);
}

/**
 * 털 무늬. R: 털 다발의 높이(가운데가 높다), G: 다발마다 다른 밝기, B: 가는 털결.
 * 가로가 몸 둘레, 세로가 털이 눕는 방향이며 사방으로 이어진다.
 */
export function createFurTexture(): THREE.DataTexture {
  const size = 256;
  const cells = 16;
  const rng = createRng(913);
  const tufts = Array.from({ length: cells * cells }, (_, i) => ({
    x: (i % cells) + 0.5 + (Math.floor(i / cells) % 2 ? 0.25 : -0.25) + (rng() - 0.5) * 0.5,
    y: Math.floor(i / cells) + 0.5 + (rng() - 0.5) * 0.6,
    tall: 0.62 + rng() * 0.42,
    tone: rng(),
  }));
  const data = new Uint8Array(size * size * 4);
  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const u = (px / size) * cells;
      const v = (py / size) * cells;
      const bend = (tileNoise((px / size) * 8, (py / size) * 8, 8, 8) - 0.5) * 0.7;
      let best = 0;
      let tone = 0.5;
      for (let oy = -2; oy <= 2; oy += 1) {
        for (let ox = -2; ox <= 2; ox += 1) {
          const cx = (Math.floor(u) + ox + cells) % cells;
          const cy = (Math.floor(v) + oy + cells) % cells;
          const tuft = tufts[cy * cells + cx];
          let dx = Math.abs(u + bend - tuft.x);
          let dy = Math.abs(v - tuft.y);
          dx = Math.min(dx, cells - dx) / 0.82;
          dy = Math.min(dy, cells - dy) / 1.35;
          const height = tuft.tall * (1 - dx * dx - dy * dy);
          if (height > best) {
            best = height;
            tone = tuft.tone;
          }
        }
      }
      const i = (py * size + px) * 4;
      data[i] = clamp01(best) * 255;
      data[i + 1] = tone * 255;
      data[i + 2] = clamp01(tileNoise((px / size) * 96, (py / size) * 10, 96, 10) * 1.3 - 0.15) * 255;
      data[i + 3] = 255;
    }
  }
  return dataTexture(data, size, size, false);
}

export interface PathTextures {
  /** 차선 하나(2.5m × 5m)의 색과 높이(A) */
  color: THREE.DataTexture;
  normal: THREE.DataTexture;
}

/**
 * 차선 하나를 덮는 돌길 텍스처. 가운데는 닳은 납작돌, 가장자리로 갈수록 흙과 이끼에 묻힌다.
 * 세 차선이 같은 텍스처를 어긋나게 반복하므로 차선 경계가 자연스럽게 이끼 줄로 보인다.
 */
export function createPathTextures(): PathTextures {
  const width = 256;
  const height = 512;
  const columns = 5;
  const rows = 10;
  const rng = createRng(4242);

  // 살짝 흐트러진 격자 위의 돌 중심들(세로로만 이어진다)
  const seeds: Array<{ x: number; y: number; tone: number; lift: number }> = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < columns; c += 1) {
      seeds.push({
        x: (c + 0.5 + (r % 2 ? 0.25 : -0.25) + (rng() - 0.5) * 0.5) / columns,
        y: (r + 0.5 + (rng() - 0.5) * 0.55) / rows,
        tone: rng(),
        lift: rng(),
      });
    }
  }

  const heights = new Float32Array(width * height);
  const color = new Uint8Array(width * height * 4);
  // 달빛 아래의 색: 돌은 푸른 회색, 흙은 어두운 남갈색, 이끼는 숲 그림자에서 한 톤 올린 청록
  const stoneDark = [88, 98, 122];
  const stoneLight = [148, 162, 190];
  const dirt = [52, 56, 70];
  const mossDark = [26, 48, 42];
  const mossLight = [56, 90, 72];

  for (let py = 0; py < height; py += 1) {
    for (let px = 0; px < width; px += 1) {
      const u = px / width;
      const v = py / height;
      const wobbleX = (tileNoise(u * 12, v * 24, 12, 24) - 0.5) * 0.055;
      const wobbleY = (tileNoise(u * 12 + 5, v * 24 + 9, 12, 24) - 0.5) * 0.03;
      let first = 9;
      let second = 9;
      let nearest = seeds[0];
      for (const seed of seeds) {
        const dx = (u + wobbleX - seed.x) * 2.5;
        let dy = v + wobbleY - seed.y;
        dy -= Math.round(dy);
        dy *= 5;
        const d = Math.sqrt(dx * dx + dy * dy * 1.15);
        if (d < first) {
          second = first;
          first = d;
          nearest = seed;
        } else if (d < second) second = d;
      }
      const edge = second - first;
      const center = Math.abs(u - 0.5) * 2;
      const patch = tileFbm(u * 5, v * 10, 5, 10, 4);
      const fine = tileFbm(u * 40, v * 80, 40, 80, 2);
      // 가운데일수록 돌이 드러나고 가장자리는 묻힌다
      const buried = smooth(0.42, 0.86, center + (patch - 0.5) * 0.7 + (nearest.lift - 0.5) * 0.35);
      const stone = smooth(0.05, 0.13, edge) * (1 - buried);
      const moss = clamp01(smooth(0.58, 0.95, center + (patch - 0.5) * 0.9) + (1 - smooth(0.02, 0.07, edge)) * 0.35 * (1 - buried));

      const tone = clamp01(nearest.tone * 0.75 + (fine - 0.5) * 0.7 + (patch - 0.5) * 0.4 + 0.1);
      const i = (py * width + px) * 4;
      for (let k = 0; k < 3; k += 1) {
        const stoneColor = stoneDark[k] + (stoneLight[k] - stoneDark[k]) * tone;
        const soil = dirt[k] * (0.72 + fine * 0.6);
        const mossColor = mossDark[k] + (mossLight[k] - mossDark[k]) * clamp01(fine * 1.3 - 0.1);
        const base = soil + (mossColor - soil) * moss;
        color[i + k] = Math.min(255, base + (stoneColor - base) * stone);
      }
      const dome = smooth(0.03, 0.3, edge);
      const h = stone * (0.42 + dome * 0.4 + nearest.lift * 0.18) + (1 - stone) * (0.16 + fine * 0.24 + moss * 0.12);
      heights[py * width + px] = h;
      color[i + 3] = clamp01(h) * 255;
    }
  }

  return {
    color: dataTexture(color, width, height, true),
    normal: dataTexture(normalsFromHeights(heights, width, height, 2.5, 5, 0.075), width, height, false),
  };
}

/** 숲 바닥: 낙엽과 짧은 풀이 겹겹이 쌓인 6m × 6m 타일 */
export function createForestFloorTexture(): THREE.Texture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D 캔버스를 만들 수 없습니다.');
  const rng = createRng(909);

  context.fillStyle = '#1a2c2a';
  context.fillRect(0, 0, size, size);
  // 가장자리를 넘어가는 그림은 반대편에도 그려 이음매를 없앤다.
  const wrapped = (x: number, y: number, radius: number, draw: () => void): void => {
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox < -radius || x + ox > size + radius || y + oy < -radius || y + oy > size + radius) continue;
        context.save();
        context.translate(x + ox, y + oy);
        draw();
        context.restore();
      }
    }
  };
  for (let i = 0; i < 140; i += 1) {
    const radius = 24 + rng() * 56;
    const tone = rng();
    wrapped(rng() * size, rng() * size, radius, () => {
      const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, tone > 0.5 ? 'rgba(44, 74, 62, 0.30)' : 'rgba(12, 22, 24, 0.42)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      context.fillStyle = gradient;
      context.fillRect(-radius, -radius, radius * 2, radius * 2);
    });
  }
  const leaves = ['#3a4a50', '#46545c', '#2d423d', '#55616a', '#33404a', '#243a36', '#4d5a52'];
  for (let i = 0; i < 950; i += 1) {
    const length = 5 + rng() * 8;
    const angle = rng() * Math.PI * 2;
    const fill = leaves[Math.floor(rng() * leaves.length)];
    const alpha = 0.35 + rng() * 0.5;
    wrapped(rng() * size, rng() * size, 16, () => {
      context.rotate(angle);
      context.globalAlpha = alpha;
      context.fillStyle = 'rgba(6, 12, 14, 0.6)';
      context.beginPath();
      context.ellipse(1, 1.6, length, length * 0.42, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = fill;
      context.beginPath();
      context.moveTo(-length, 0);
      context.quadraticCurveTo(0, -length * 0.6, length, 0);
      context.quadraticCurveTo(0, length * 0.6, -length, 0);
      context.fill();
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** 보름달. 어두운 바다 무늬를 방아 찧는 달토끼로 배치했다. */
export function createMoonTexture(): THREE.Texture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D 캔버스를 만들 수 없습니다.');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, size, size);

  context.filter = 'blur(5px)';
  context.fillStyle = 'rgba(70, 96, 150, 0.55)';
  const blob = (x: number, y: number, rx: number, ry: number, angle = 0): void => {
    context.beginPath();
    context.ellipse(x * size, y * size, rx * size, ry * size, angle, 0, Math.PI * 2);
    context.fill();
  };
  blob(0.44, 0.6, 0.15, 0.17, 0.3); // 몸
  blob(0.54, 0.41, 0.095, 0.085, 0.2); // 머리
  blob(0.47, 0.25, 0.034, 0.12, -0.35); // 귀
  blob(0.57, 0.24, 0.034, 0.115, 0.1);
  blob(0.61, 0.56, 0.09, 0.03, 0.5); // 앞발
  blob(0.72, 0.66, 0.075, 0.09, 0); // 절구
  blob(0.7, 0.45, 0.018, 0.16, -0.15); // 공이
  blob(0.36, 0.76, 0.12, 0.05, 0.1); // 뒷발

  context.filter = 'blur(2px)';
  const rng = createRng(31);
  for (let i = 0; i < 46; i += 1) {
    const angle = rng() * Math.PI * 2;
    const distance = Math.sqrt(rng()) * 0.47;
    const radius = 0.006 + rng() * rng() * 0.03;
    context.fillStyle = rng() > 0.4 ? 'rgba(120, 150, 200, 0.20)' : 'rgba(255, 255, 255, 0.5)';
    blob(0.5 + Math.cos(angle) * distance, 0.5 + Math.sin(angle) * distance, radius, radius);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

function normalsFromHeights(
  heights: Float32Array,
  width: number,
  height: number,
  metersX: number,
  metersY: number,
  relief: number,
): Uint8Array<ArrayBuffer> {
  const data = new Uint8Array(width * height * 4);
  const scaleX = (relief * width) / metersX / 2;
  const scaleY = (relief * height) / metersY / 2;
  for (let y = 0; y < height; y += 1) {
    const up = ((y + 1) % height) * width;
    const down = ((y - 1 + height) % height) * width;
    for (let x = 0; x < width; x += 1) {
      const right = heights[y * width + ((x + 1) % width)];
      const left = heights[y * width + ((x - 1 + width) % width)];
      const nx = (left - right) * scaleX;
      const ny = (heights[down + x] - heights[up + x]) * scaleY;
      const inverse = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const i = (y * width + x) * 4;
      data[i] = (nx * inverse * 0.5 + 0.5) * 255;
      data[i + 1] = (ny * inverse * 0.5 + 0.5) * 255;
      data[i + 2] = (inverse * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  return data;
}

/** 잎 텍스처 묶음. 각 칸의 UV 범위는 LEAF_ATLAS로 찾는다. */
export const LEAF_ATLAS = {
  broad: [0, 0.5, 0.5, 1],
  needle: [0.5, 0.5, 1, 1],
  /** 잎이 아닌 부분(줄기·돌)이 쓰는 꽉 찬 흰색 칸 */
  solid: [0.75, 0.25],
} as const;

export function createLeafAtlas(): THREE.Texture {
  const size = 512;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D 캔버스를 만들 수 없습니다.');
  const rng = createRng(5150);

  // 활엽수: 잔가지 하나에 달린 잎 한 무더기
  const leaf = (x: number, y: number, angle: number, length: number, tone: number): void => {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.fillStyle = `rgb(${tone}, ${tone}, ${tone})`;
    context.beginPath();
    context.moveTo(0, 0);
    context.bezierCurveTo(length * 0.28, -length * 0.34, length * 0.72, -length * 0.26, length, 0);
    context.bezierCurveTo(length * 0.72, length * 0.26, length * 0.28, length * 0.34, 0, 0);
    context.fill();
    context.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(length * 0.08, 0);
    context.lineTo(length * 0.92, 0);
    context.stroke();
    context.restore();
  };
  const leaves = Array.from({ length: 34 }, () => {
    const angle = rng() * Math.PI * 2;
    const distance = Math.pow(rng(), 0.7) * half * 0.3;
    return { angle: angle + (rng() - 0.5) * 0.9, x: half / 2 + Math.cos(angle) * distance, y: half / 2 + Math.sin(angle) * distance, tone: 130 + rng() * 125 };
  });
  leaves.sort((a, b) => a.tone - b.tone);
  for (const item of leaves) leaf(item.x, item.y, item.angle, half * (0.15 + rng() * 0.06), Math.floor(item.tone));

  // 소나무: 부채처럼 퍼진 솔잎
  context.lineCap = 'round';
  for (let tuft = 0; tuft < 7; tuft += 1) {
    const cx = half * 1.5 + (rng() - 0.5) * half * 0.42;
    const cy = half / 2 + (rng() - 0.5) * half * 0.36;
    for (let i = 0; i < 26; i += 1) {
      const angle = (i / 26) * Math.PI * 2 + (rng() - 0.5) * 0.2;
      const length = half * (0.17 + rng() * 0.09);
      const tone = 120 + Math.floor(rng() * 135);
      context.strokeStyle = `rgb(${tone}, ${tone}, ${tone})`;
      context.lineWidth = 3.4;
      context.beginPath();
      context.moveTo(cx, cy);
      context.quadraticCurveTo(cx + Math.cos(angle) * length * 0.6, cy + Math.sin(angle) * length * 0.6 - 4, cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
      context.stroke();
    }
  }
  context.fillStyle = '#fff';
  context.fillRect(half + 2, half + 2, half - 2, half - 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}
