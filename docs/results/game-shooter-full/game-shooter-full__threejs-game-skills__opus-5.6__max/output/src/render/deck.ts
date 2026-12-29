import * as THREE from 'three';
import { CFG, CRATES, GATES } from '../sim/config.ts';
import { createRng } from '../sim/rng.ts';
import { bakeDeck, DISPLAY_FONT } from './deckTexture.ts';
import { ball, box, chamferBox, cyl, PartBuilder } from './geo.ts';
import { createHullMaterial } from './hull.ts';
import type { HullMaterial } from './hull.ts';
import { C } from './palette.ts';

const HALF = CFG.arena.half;
const GW = CFG.arena.gateWidth;

const CRATE_COLORS = ['#4d6272', '#6f5d4b', '#54665a', '#666c75'];
const CRATE_LABELS = ['냉각수', '정비 부품', '예비 전력', '공구'];

/** 갑판 · 화물 상자 · 난간 · 게이트 · 정거장 외벽. 움직이지 않는 구조물은 한 메시로 합친다 */
export class Deck {
  readonly group = new THREE.Group();
  /** 게이트별 경보 세기 0–1 */
  readonly gateAlert = [0, 0, 0, 0];
  /** 비상등 전체 세기. 승리하면 꺼진다 */
  alarm = 1;

  private readonly structure: HullMaterial;
  private readonly glow: THREE.ShaderMaterial;
  private readonly lights: THREE.PointLight[] = [];
  private readonly beacons: THREE.InstancedMesh;
  private readonly beaconMaterial: THREE.MeshBasicMaterial;
  private readonly tmpColor = new THREE.Color();
  private readonly red = new THREE.Color(C.danger);

  constructor(textureSize: number, anisotropy: number) {
    const tex = bakeDeck(textureSize, anisotropy);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(HALF * 2, HALF * 2).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({
        map: tex.map,
        roughnessMap: tex.orm,
        metalnessMap: tex.orm,
        normalMap: tex.normal,
        normalScale: new THREE.Vector2(0.9, 0.9),
        roughness: 1,
        metalness: 1,
        envMapIntensity: 0.75,
      }),
    );
    floor.receiveShadow = true;
    this.group.add(floor);

    this.structure = createHullMaterial({ metalness: 0.5, roughness: 0.52 });
    const parts = new PartBuilder();
    this.buildCrates(parts);
    this.buildRails(parts);
    this.buildGates(parts);
    const structure = new THREE.Mesh(parts.build(), this.structure);
    structure.castShadow = true;
    structure.receiveShadow = true;
    this.group.add(structure);

    const outside = new PartBuilder();
    this.buildExterior(outside);
    const exterior = new THREE.Mesh(outside.build(), this.structure);
    this.group.add(exterior);

    this.group.add(this.buildCrateLabels(anisotropy));

    // 비상등: 네 모서리의 붉은 등(실제 조명)과 게이트 경보등
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const light = new THREE.PointLight(C.danger, 0, 19, 1.7);
      light.position.set(sx * 17.2, 2.7, sz * 17.2);
      this.lights.push(light);
      this.group.add(light);
    }
    this.beaconMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    this.beacons = new THREE.InstancedMesh(ball(0.17, 2), this.beaconMaterial, 12);
    const m = new THREE.Matrix4();
    let slot = 0;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      this.beacons.setMatrixAt(slot, m.makeTranslation(sx * 18.7, 1.62, sz * 18.7));
      slot += 1;
    }
    for (const g of GATES) {
      for (const s of [-1, 1]) {
        const o = s * (GW / 2 + 0.45);
        const x = g.dx * (HALF + 0.35) + (g.dx === 0 ? o : 0);
        const z = g.dz * (HALF + 0.35) + (g.dz === 0 ? o : 0);
        this.beacons.setMatrixAt(slot, m.makeTranslation(x, 2.22, z));
        slot += 1;
      }
    }
    for (let i = 0; i < 12; i += 1) this.beacons.setColorAt(i, this.red);
    this.beacons.frustumCulled = false;
    this.group.add(this.beacons);

    this.glow = this.buildGlow();
  }

  private buildCrates(parts: PartBuilder): void {
    CRATES.forEach((c) => {
      const local = new PartBuilder();
      const w = c.hw * 2;
      const d = c.hd * 2;
      const base = CRATE_COLORS[c.style];
      const dark = new THREE.Color(base).multiplyScalar(0.55);
      const light = new THREE.Color(base).lerp(new THREE.Color('#ffffff'), 0.22);
      local.add(chamferBox(w * 0.96, 0.14, d * 0.96, 0.03), { color: C.rubber, at: [0, 0.07, 0] });
      local.add(chamferBox(w - 0.08, c.h - 0.2, d - 0.08, 0.05), { color: base, at: [0, 0.12 + (c.h - 0.2) / 2, 0] });
      // 모서리 기둥과 상판 테두리
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          local.add(chamferBox(0.2, c.h, 0.2, 0.04), {
            color: light, at: [sx * (c.hw - 0.1), c.h / 2 + 0.02, sz * (c.hd - 0.1)],
          });
        }
        local.add(chamferBox(0.13, 0.13, d - 0.36, 0.03), { color: light, at: [sx * (c.hw - 0.08), c.h - 0.05, 0] });
        local.add(chamferBox(w - 0.36, 0.13, 0.13, 0.03), { color: light, at: [0, c.h - 0.05, sx * (c.hd - 0.08)] });
      }
      // 옆면 골과 상판 보강대
      const ribs = (len: number, along: 'x' | 'z', offset: number): void => {
        const n = Math.max(3, Math.round(len / 0.34));
        for (let i = 0; i < n; i += 1) {
          const t = ((i + 0.5) / n - 0.5) * (len - 0.5);
          for (const s of [-1, 1]) {
            local.add(box(along === 'x' ? 0.11 : 0.07, c.h - 0.5, along === 'x' ? 0.07 : 0.11), {
              color: dark, at: along === 'x' ? [t, c.h / 2, s * offset] : [s * offset, c.h / 2, t],
            });
          }
        }
      };
      ribs(w, 'x', c.hd - 0.02);
      ribs(d, 'z', c.hw - 0.02);
      const longX = c.hw >= c.hd;
      const beams = 4;
      const span = (longX ? w : d) - 0.7;
      for (let i = 0; i < beams; i += 1) {
        const t = ((i + 0.5) / beams - 0.5) * span;
        if (Math.abs(t) < span * 0.2) continue;
        local.add(box(longX ? 0.1 : w - 0.4, 0.05, longX ? d - 0.4 : 0.1), {
          color: dark, at: longX ? [t, c.h - 0.06, 0] : [0, c.h - 0.06, t],
        });
      }
      // 상태등
      local.add(box(0.16, 0.05, 0.05), { color: '#9cc4ff', glow: 1.3, at: [-c.hw + 0.34, c.h - 0.26, c.hd - 0.01] });
      local.add(box(0.05, 0.05, 0.05), { color: C.danger, glow: 1.4, at: [-c.hw + 0.52, c.h - 0.26, c.hd - 0.01] });
      const matrix = new THREE.Matrix4()
        .makeRotationY(c.rot)
        .setPosition(c.x, 0, c.z);
      const built = local.build();
      parts.addBuilt(built, matrix);
      built.dispose();
    });
  }

  /** 카메라에서 가장 잘 보이는 상자 윗면에 이름표를 붙인다 */
  private buildCrateLabels(anisotropy: number): THREE.Mesh {
    const cell = 256;
    const canvas = document.createElement('canvas');
    canvas.width = cell * 4;
    canvas.height = cell * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('상자 이름표 캔버스를 만들지 못했습니다.');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    CRATES.forEach((c, i) => {
      const x = (i % 4) * cell;
      const y = Math.floor(i / 4) * cell;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, cell, cell);
      ctx.clip();
      ctx.fillStyle = 'rgba(238,242,247,0.9)';
      ctx.font = `112px "${DISPLAY_FONT}", "Malgun Gothic", sans-serif`;
      ctx.fillText(String(i + 1), x + cell / 2, y + 82);
      ctx.font = '700 54px "Deck UI", "Malgun Gothic", sans-serif';
      ctx.fillText(CRATE_LABELS[c.style], x + cell / 2, y + 172);
      ctx.fillStyle = '#c99a24';
      for (let s = 0; s < 8; s += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 26 + s * 26, y + 232);
        ctx.lineTo(x + 39 + s * 26, y + 232);
        ctx.lineTo(x + 51 + s * 26, y + 216);
        ctx.lineTo(x + 38 + s * 26, y + 216);
        ctx.fill();
      }
      ctx.restore();
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;

    const positions: number[] = [];
    const uvs: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    CRATES.forEach((c, i) => {
      const s = Math.min(c.hw, c.hd) * 0.72;
      const cos = Math.cos(c.rot);
      const sin = Math.sin(c.rot);
      const o = positions.length / 3;
      for (const [lx, lz, u, v] of [[-s, -s, 0, 1], [s, -s, 1, 1], [s, s, 1, 0], [-s, s, 0, 0]]) {
        positions.push(c.x + lx * cos + lz * sin, c.h - 0.055, c.z - lx * sin + lz * cos);
        normals.push(0, 1, 0);
        uvs.push(((i % 4) + u) / 4, 1 - (Math.floor(i / 4) + 1 - v) / 2);
      }
      indices.push(o, o + 2, o + 1, o, o + 3, o + 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    const mesh = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        map: tex, transparent: true, roughness: 0.8, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2,
        polygonOffsetUnits: -2, depthWrite: false,
      }),
    );
    mesh.receiveShadow = true;
    return mesh;
  }

  private buildRails(parts: PartBuilder): void {
    const span = HALF - (GW / 2 + 0.95);
    const mid = GW / 2 + 0.95 + span / 2;
    const edge = HALF + 0.08;
    for (const g of GATES) {
      for (const s of [-1, 1]) {
        const alongX = g.dx === 0;
        const cx = alongX ? s * mid : g.dx * edge;
        const cz = alongX ? g.dz * edge : s * mid;
        const bar = (h: number, y: number, t: number, color: THREE.ColorRepresentation): void => {
          parts.add(chamferBox(alongX ? span : t, h, alongX ? t : span, 0.02), { color, at: [cx, y, cz] });
        };
        bar(0.09, 0.92, 0.1, '#9aa5b2');
        bar(0.05, 0.6, 0.05, '#6c7683');
        bar(0.26, 0.13, 0.12, '#3b424c');
        const n = Math.round(span / 2.05);
        for (let i = 0; i <= n; i += 1) {
          const t = (i / n - 0.5) * (span - 0.12);
          const x = alongX ? cx + t : cx;
          const z = alongX ? cz : cz + t;
          parts.add(chamferBox(0.13, 0.94, 0.13, 0.025), { color: '#565f6a', at: [x, 0.47, z] });
          if (i < n && i % 2 === 0) {
            // 난간 발치의 붉은 유도등
            const half = (span / n) * 0.5;
            const lx = alongX ? x + half : x - g.dx * 0.075;
            const lz = alongX ? z - g.dz * 0.075 : z + half;
            parts.add(box(alongX ? 0.62 : 0.03, 0.06, alongX ? 0.03 : 0.62), {
              color: C.danger, glow: 0.95, at: [lx, 0.17, lz],
            });
          }
        }
      }
    }
    // 갑판 두께와 모서리 비상등 기둥
    parts.add(chamferBox(HALF * 2 + 1.1, 1.1, HALF * 2 + 1.1, 0.25), { color: '#2a2f36', at: [0, -0.57, 0] });
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = sx * 18.7;
      const z = sz * 18.7;
      parts.add(cyl(0.34, 0.42, 0.18, 8), { color: '#3b424c', at: [x, 0.09, z] });
      parts.add(cyl(0.13, 0.17, 1.2, 8), { color: '#565f6a', at: [x, 0.78, z] });
      parts.add(cyl(0.26, 0.2, 0.12, 8), { color: '#3b424c', at: [x, 1.42, z] });
      parts.add(cyl(0.05, 0.2, 0.1, 8), { color: '#3b424c', at: [x, 1.86, z] });
      for (let i = 0; i < 3; i += 1) {
        const a = (i / 3) * Math.PI * 2;
        parts.add(box(0.03, 0.4, 0.03), { color: '#3b424c', at: [x + Math.cos(a) * 0.21, 1.64, z + Math.sin(a) * 0.21] });
      }
    }
  }

  private buildGates(parts: PartBuilder): void {
    for (const g of GATES) {
      const yaw = Math.atan2(g.dx, g.dz);
      const local = new PartBuilder();
      // 로컬 +Z가 바깥쪽
      for (const s of [-1, 1]) {
        const x = s * (GW / 2 + 0.45);
        local.add(chamferBox(0.84, 1.95, 0.95, 0.12, [0.72, 0.8]), { color: '#4a525d', at: [x, 0.96, 0.35] });
        local.add(chamferBox(0.6, 0.2, 0.72, 0.05), { color: '#2b3037', at: [x, 2.0, 0.35] });
        local.add(chamferBox(0.1, 1.3, 0.55, 0.03), { color: C.hazard, at: [x - s * 0.4, 0.8, 0.35] });
        for (let i = 0; i < 3; i += 1) {
          local.add(box(0.12, 0.17, 0.57), { color: '#17191c', at: [x - s * 0.4, 0.42 + i * 0.4, 0.35] });
        }
        local.add(box(0.05, 1.1, 0.07), { color: C.danger, glow: 1.5, at: [x - s * 0.46, 0.85, 0.02] });
        for (let i = 0; i < 3; i += 1) {
          const a = (i / 3) * Math.PI * 2;
          local.add(box(0.03, 0.34, 0.03), { color: '#2b3037', at: [x + Math.cos(a) * 0.21, 2.26, 0.35 + Math.sin(a) * 0.21] });
        }
        local.add(cyl(0.05, 0.22, 0.09, 8), { color: '#2b3037', at: [x, 2.45, 0.35] });
        // 진입로 난간
        local.add(chamferBox(0.16, 0.34, 5.4, 0.04), { color: '#4a525d', at: [s * (GW / 2 + 0.1), 0.05, 3.4] });
        for (let i = 0; i < 4; i += 1) {
          local.add(box(0.1, 0.06, 0.34), { color: C.danger, glow: 1.2, at: [s * (GW / 2 + 0.1), 0.25, 1.6 + i * 1.25] });
        }
      }
      // 진입로 바닥
      local.add(chamferBox(GW, 0.4, 5.6, 0.1), { color: '#333941', at: [0, -0.24, 3.4] });
      for (let i = 0; i < 6; i += 1) {
        local.add(box(GW - 0.3, 0.03, 0.1), { color: '#20242a', at: [0, -0.03, 1.2 + i * 0.86] });
      }
      const built = local.build();
      parts.addBuilt(built, new THREE.Matrix4().makeRotationY(yaw).setPosition(g.dx * HALF, 0, g.dz * HALF));
      built.dispose();
    }
  }

  /** 갑판 바깥 정거장 구조물. 난간 근처에서만 보이고 갑판보다 낮아 시야를 가리지 않는다 */
  private buildExterior(parts: PartBuilder): void {
    const rng = createRng(909);
    const hullA = '#3c444f';
    const hullB = '#2c323a';
    const windowGlow = '#c9dcff';
    // 갑판을 받치는 큰 보
    for (const s of [-1, 1]) {
      parts.add(chamferBox(74, 1.6, 2.6, 0.3), { color: hullB, at: [0, -3.4, s * 13] });
      parts.add(chamferBox(2.6, 1.6, 74, 0.3), { color: hullB, at: [s * 13, -4.6, 0] });
    }
    const truss = (x: number, z: number, len: number, along: 'x' | 'z', y: number): void => {
      const n = Math.round(len / 2.4);
      for (const s of [-1, 1]) {
        parts.add(box(along === 'x' ? len : 0.22, 0.22, along === 'x' ? 0.22 : len), {
          color: '#5a6470', at: along === 'x' ? [x, y, z + s * 1.1] : [x + s * 1.1, y, z],
        });
      }
      for (let i = 0; i < n; i += 1) {
        const t = ((i + 0.5) / n - 0.5) * len;
        const r = i % 2 === 0 ? 0.74 : -0.74;
        parts.add(box(along === 'x' ? 0.14 : 2.9, 0.14, along === 'x' ? 2.9 : 0.14), {
          color: '#4a535f', at: along === 'x' ? [x + t, y, z] : [x, y, z + t], rot: [0, r, 0],
        });
      }
    };
    truss(0, -29, 46, 'x', -2.2);
    truss(0, 28, 46, 'x', -4.4);
    truss(-29, 0, 46, 'z', -3);
    truss(29, 0, 46, 'z', -3);

    // 거주·창고 모듈
    const module = (x: number, y: number, z: number, r: number, len: number, along: 'x' | 'z'): void => {
      const rot: [number, number, number] = along === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
      parts.add(cyl(r, r, len, 12), { color: hullA, at: [x, y, z], rot });
      for (const t of [-0.5, -0.17, 0.17, 0.5]) {
        parts.add(cyl(r * 1.05, r * 1.05, 0.4, 12), {
          color: hullB, at: along === 'x' ? [x + t * len, y, z] : [x, y, z + t * len], rot,
        });
      }
      const n = Math.round(len / 0.75);
      for (let i = 0; i < n; i += 1) {
        if (rng() < 0.42) continue;
        const t = ((i + 0.5) / n - 0.5) * (len - 1.2);
        const up = r * 0.86;
        for (const s of [-1, 1]) {
          if (rng() < 0.3) continue;
          parts.add(box(along === 'x' ? 0.34 : 0.05, 0.16, along === 'x' ? 0.05 : 0.34), {
            color: windowGlow, glow: 0.65 + rng() * 0.5,
            at: along === 'x' ? [x + t, y + up * 0.55, z + s * up] : [x + s * up, y + up * 0.55, z + t],
          });
        }
      }
    };
    module(-31, -4.2, -20, 3.1, 15, 'x');
    module(30, -5, -24, 3.6, 17, 'x');
    module(-33, -6, 19, 3.4, 16, 'z');
    module(33, -5.6, 17, 3, 18, 'z');
    module(-10, -5.4, -36, 3.8, 20, 'x');
    module(13, -8, 34, 3.6, 18, 'x');

    // 태양광 날개
    for (const [x, z, y] of [[-42, -4, -5], [43, 0, -6], [18, -38, -7]] as const) {
      parts.add(box(12, 0.12, 20), { color: '#141f38', at: [x, y, z] });
      for (let i = 0; i <= 4; i += 1) parts.add(box(0.1, 0.16, 20), { color: '#5a6470', at: [x - 6 + i * 3, y, z] });
      for (let i = 0; i <= 5; i += 1) parts.add(box(12, 0.16, 0.1), { color: '#5a6470', at: [x, y, z - 10 + i * 4] });
    }

    // 관제탑 쪽 낮은 블록들(북쪽 난간 너머)
    for (let i = 0; i < 16; i += 1) {
      const x = -26 + i * 3.4 + rng() * 1.2;
      if (Math.abs(x) < 5.5) continue;
      const h = 0.8 + rng() * 2.6;
      const w = 1.8 + rng() * 1.6;
      const z = -25.4 - rng() * 4.5;
      parts.add(chamferBox(w, h, 2.2 + rng() * 1.8, 0.15), { color: rng() < 0.5 ? hullA : hullB, at: [x, h / 2 - 1.6, z] });
      if (rng() < 0.6) {
        parts.add(box(w * 0.6, 0.1, 0.05), { color: windowGlow, glow: 0.9, at: [x, h - 2, z + 1.9] });
      }
      if (rng() < 0.4) parts.add(cyl(0.03, 0.05, 2.2, 5), { color: '#5a6470', at: [x, h - 0.6, z] });
    }
    for (let i = 0; i < 40; i += 1) {
      const a = rng() * Math.PI * 2;
      const r = 27 + rng() * 14;
      const s = 0.6 + rng() * 1.8;
      parts.add(chamferBox(s * 1.4, s, s * 1.2, 0.1), {
        color: rng() < 0.5 ? hullA : hullB, at: [Math.cos(a) * r * 1.1, -4 - rng() * 5, Math.sin(a) * r], rot: [0, rng() * 3, 0],
      });
    }
  }

  /**
   * 바닥 위 빛을 한 장의 가산 셰이더로 그린다:
   * 반응로의 푸른 파문, 통로를 따라 흐르는 푸른 선(게이트 쪽 끝은 붉게), 모서리에서 도는 비상등 빛줄기.
   */
  private buildGlow(): THREE.ShaderMaterial {
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uAlarm: { value: 1 },
        uPulse: { value: 0 },
        uAlert: { value: new THREE.Vector4() },
        uBlue: { value: new THREE.Color(C.reactor) },
        uRed: { value: new THREE.Color('#ff1f30') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vP;
        void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uAlarm, uPulse; uniform vec4 uAlert; uniform vec3 uBlue, uRed;
        varying vec2 vP;
        float sweep(vec2 p, vec2 c, float phase) {
          vec2 q = p - c;
          float d = length(q);
          float a = atan(q.y, q.x) - uTime * 2.1 - phase;
          float beam = cos(a);
          beam = beam * beam; beam = beam * beam; beam = beam * beam;
          float fall = 1.0 - smoothstep(0.6, 12.5, d);
          return beam * fall * fall * 0.75 + exp(-d * d * 0.55) * 0.5;
        }
        void main() {
          vec2 p = vP;
          float r = length(p);
          vec3 col = vec3(0.0);

          // 반응로: 은은한 푸른 웅덩이와 바깥으로 번지는 파문
          float pool = exp(-max(r - 2.4, 0.0) * 0.36) * step(2.4, r);
          float ripple = sin(r * 2.2 - uTime * 2.6) * 0.5 + 0.5;
          ripple = ripple * ripple * ripple;
          col += uBlue * pool * (0.11 + ripple * 0.12);
          // 웨이브를 정리하면 푸른 고리가 갑판 전체로 퍼진다
          float ringR = (r - uPulse * 30.0) / 1.1;
          col += uBlue * exp(-ringR * ringR) * step(0.001, uPulse) * (1.0 - uPulse) * 1.5;

          // 통로 양옆의 유도선
          vec2 q = abs(p);
          float alongAxis = max(q.x, q.y);
          float across = min(q.x, q.y);
          float line = 1.0 - smoothstep(0.035, 0.085, abs(across - 1.72));
          float halo = exp(-abs(across - 1.72) * 5.0) * 0.16;
          float reach = smoothstep(5.3, 5.8, alongAxis) * (1.0 - smoothstep(18.4, 18.8, alongAxis));
          float flow = fract(alongAxis * 0.16 - uTime * 0.42);
          flow = smoothstep(0.62, 0.98, flow) * (1.0 - smoothstep(0.98, 1.0, flow));
          float heat = smoothstep(11.5, 17.5, alongAxis);
          float side = p.x > 0.0 ? 1.0 : -1.0;
          float alert = q.x > q.y ? (p.x > 0.0 ? uAlert.y : uAlert.w) : (p.y > 0.0 ? uAlert.z : uAlert.x);
          float blink = step(0.5, fract(uTime * 5.0));
          vec3 lineCol = mix(uBlue * 1.1, uRed, heat);
          float amount = 0.2 + flow * (1.0 - heat) * 1.15 + heat * (0.12 + alert * (0.6 + blink * 1.6));
          col += lineCol * (line + halo) * reach * amount;
          // 게이트 앞 경보 불빛
          float gate = exp(-max(18.8 - alongAxis, 0.0) * 0.5) * exp(-across * across * 0.09);
          col += uRed * gate * (0.16 * uAlarm + alert * (0.35 + blink * 0.45));

          // 네 모서리에서 도는 비상등
          float s = sweep(p, vec2(-18.7, -18.7), 0.0) + sweep(p, vec2(18.7, -18.7), 1.6)
                  + sweep(p, vec2(18.7, 18.7), 3.1) + sweep(p, vec2(-18.7, 18.7), 4.7);
          col += uRed * s * uAlarm * 0.5;
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2).rotateX(-Math.PI / 2), material);
    mesh.position.y = 0.012;
    mesh.renderOrder = 1;
    this.group.add(mesh);
    return material;
  }

  /** 웨이브 정리 파문(0–1) */
  set pulse(value: number) {
    this.glow.uniforms.uPulse.value = value;
  }

  update(time: number): void {
    this.structure.userData.hull.uTime.value = time;
    const u = this.glow.uniforms;
    u.uTime.value = time;
    u.uAlarm.value = this.alarm;
    u.uAlert.value.set(this.gateAlert[0], this.gateAlert[1], this.gateAlert[2], this.gateAlert[3]);
    for (let i = 0; i < 4; i += 1) {
      const wave = 0.72 + 0.28 * Math.sin(time * 4.2 + i * 1.57);
      this.lights[i].intensity = 62 * wave * this.alarm;
      this.beacons.setColorAt(i, this.tmpColor.copy(this.red).multiplyScalar((1.2 + 2.6 * wave * wave) * (0.15 + this.alarm * 0.85)));
    }
    for (let i = 0; i < 8; i += 1) {
      const alert = this.gateAlert[i >> 1];
      const blink = Math.sin(time * 31) > 0 ? 1 : 0.25;
      const level = 0.5 + 0.4 * Math.sin(time * 3 + (i >> 1)) + alert * blink * 5;
      this.beacons.setColorAt(4 + i, this.tmpColor.copy(this.red).multiplyScalar(level * (0.2 + this.alarm * 0.8)));
    }
    if (this.beacons.instanceColor) this.beacons.instanceColor.needsUpdate = true;
  }
}
