// 스테이지 데이터 — 투석기는 원점, 발사 방향은 -Z
const W = 'wood', S = 'stone', G = 'glass';

export const STAGES = [
  {
    id: 1,
    name: '나무 망루',
    desc: '나무로만 된 탑 하나. 기둥 하나만 잃어도 위층이 버티지 못합니다.',
    hint: '투석기 팔을 잡고 뒤로 끌었다 놓으세요. W/S로 발사 각도를 바꿉니다.',
    stones: { normal: 4, bomb: 0, split: 0 },
    stars: [2600, 3600], // 2★, 3★ 점수 기준 (1★ = 깃발을 모두 떨어뜨림)
    seed: 101,
    terrain: { type: 'plain' },
    flagFallY: 0.3,
    focus: [0, 3.2, -24],
    watch: { yaw: 0.55, pitch: 0.22, r: 17 },
    build(add) {
      const z0 = -24;
      const postH = 1.8, slabT = 0.3, half = 1.0;
      for (let lv = 0; lv < 3; lv++) {
        const y0 = lv * (postH + slabT);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          add({ mat: W, size: [0.45, postH, 0.45], pos: [sx * half, y0 + postH / 2, z0 + sz * half] });
        }
        // 바닥판은 널빤지를 엮은 속 빈 판으로 보고 질량 40%
        add({ mat: W, size: [2.8, slabT, 2.8], pos: [0, y0 + postH + slabT / 2, z0], massScale: 0.4 });
      }
      const top = 3 * (postH + slabT);
      add({ mat: W, size: [2.8, 0.6, 0.25], pos: [0, top + 0.3, z0 + 1.25] });
      add({ mat: W, size: [2.8, 0.6, 0.25], pos: [0, top + 0.3, z0 - 1.25] });
      add({ mat: W, size: [0.9, 0.9, 0.9], pos: [0, top + 0.45, z0], flag: true });
      add({ mat: W, size: [0.8, 0.8, 0.8], pos: [0.1, 0.4, z0 + 0.1] });
      add({ mat: W, size: [0.7, 0.7, 0.7], pos: [-0.2, 2.1 + 0.35, z0 - 0.1] });
      add({ mat: W, size: [0.6, 0.6, 0.6], pos: [0.3, 4.2 + 0.3, z0 + 0.2] });
    },
  },
  {
    id: 2,
    name: '돌벽 뒤 수정탑',
    desc: '낮은 돌벽이 수정탑의 밑동을 가립니다. 돌벽은 잘 부서지지 않습니다.',
    hint: '벽을 넘기려면 각도를 높이세요(W). 폭발 돌은 비행 중 클릭하면 터집니다.',
    stones: { normal: 2, bomb: 2, split: 0 },
    stars: [4200, 5600],
    seed: 202,
    terrain: { type: 'plain' },
    flagFallY: 0.3,
    focus: [0.8, 2.4, -25],
    watch: { yaw: 1.2, pitch: 0.3, r: 17 },
    build(add) {
      // 앞 돌벽: 6단, 엇갈려 쌓기
      const zw = -21.5, bw = 1.5, bh = 0.6, bd = 0.7, len = 9;
      for (let c = 0; c < 6; c++) {
        const y = c * bh + bh / 2;
        let x = -len / 2;
        let first = c % 2 === 1;
        while (x < len / 2 - 1e-6) {
          const wdt = Math.min(first ? bw / 2 : bw, len / 2 - x);
          first = false;
          add({ mat: S, size: [wdt - 0.01, bh, bd], pos: [x + wdt / 2, y, zw] });
          x += wdt;
        }
      }
      // 수정탑 (3층)
      const zt = -26;
      const lv = [
        { p: 0.45, h: 1.6, o: 0.9, slab: 2.4 },
        { p: 0.4, h: 1.4, o: 0.7, slab: 1.9 },
        { p: 0.35, h: 1.2, o: 0.55, slab: 1.5 },
      ];
      let y = 0;
      for (const L of lv) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          add({ mat: G, size: [L.p, L.h, L.p], pos: [sx * L.o, y + L.h / 2, zt + sz * L.o] });
        }
        y += L.h;
        add({ mat: G, size: [L.slab, 0.25, L.slab], pos: [0, y + 0.125, zt], massScale: 0.4 });
        y += 0.25;
      }
      add({ mat: G, size: [0.6, 0.9, 0.6], pos: [0, y + 0.45, zt], flag: true });
      // 옆 수정 오벨리스크
      const ox = 3.4, oz = -24.8;
      let oy = 0;
      for (let i = 0; i < 3; i++) {
        const s = 0.75 - i * 0.08;
        add({ mat: G, size: [s, 1.0, s], pos: [ox, oy + 0.5, oz] });
        oy += 1.0;
      }
      add({ mat: G, size: [0.45, 0.6, 0.45], pos: [ox, oy + 0.3, oz], flag: true });
    },
  },
  {
    id: 3,
    name: '출렁다리 요새',
    desc: '협곡을 잇는 출렁다리 위의 요새. 다리를 붙든 것이 무엇인지 살펴보세요.',
    hint: '분열 돌은 비행 중 클릭하면 세 개로 갈라집니다. 협곡에 떨어지면 깃발도 떨어진 것!',
    stones: { normal: 2, bomb: 1, split: 2 },
    stars: [5200, 7000],
    seed: 303,
    terrain: { type: 'canyon', nearZ: -21, farZ: -33, floorY: -9 },
    flagFallY: -1.2,
    focus: [0, 0.5, -27],
    watch: { yaw: 1.15, pitch: 0.2, r: 21 },
    build(add) {
      const nearZ = -21, farZ = -33;
      const N = 12, L = (nearZ - farZ) / N;
      const planks = [];
      for (let k = 0; k < N; k++) {
        const z = nearZ - L / 2 - k * L;
        planks.push(add({
          mat: W, kind: 'plank', size: [3.2, 0.3, L - 0.03], pos: [0, -0.15, z],
          pinned: true, vmass: 900, dvLimit: 16,
        }));
      }
      const near = [], far = [];
      for (const sx of [-1, 1]) {
        near.push(add({ mat: W, kind: 'post', size: [0.36, 1.7, 0.36], pos: [sx * 1.95, 0.85, nearZ + 0.45], pinned: true, vmass: 150 }));
        far.push(add({ mat: W, kind: 'post', size: [0.36, 1.7, 0.36], pos: [sx * 1.95, 0.85, farZ - 0.45], pinned: true, vmass: 150 }));
      }
      // 요새 본체
      const zA = -25.3, zB = -28.7, zc = (zA + zB) / 2;
      for (const sx of [-1, 1]) for (const z of [zA, zB]) {
        add({ mat: S, size: [1.0, 0.7, 1.0], pos: [sx * 0.95, 0.35, z] });
      }
      for (const sx of [-1, 1]) {
        add({ mat: W, size: [0.5, 0.3, 4.4], pos: [sx * 0.95, 0.85, zc] });
        add({ mat: G, size: [0.3, 1.0, 2.6], pos: [sx * 0.95, 1.5, zc], massScale: 0.6 });
        for (const z of [zA + 0.1, zB - 0.1]) {
          add({ mat: W, size: [0.45, 1.5, 0.45], pos: [sx * 0.95, 1.75, z] });
        }
      }
      add({ mat: W, size: [2.7, 0.3, 4.4], pos: [0, 2.65, zc], massScale: 0.4 });
      add({ mat: S, size: [0.7, 0.7, 0.7], pos: [0, 3.15, zc + 0.4], flag: true });
      add({ mat: G, size: [0.4, 0.6, 0.4], pos: [0.95, 3.1, zA + 0.2] });
      add({ mat: G, size: [0.4, 0.6, 0.4], pos: [-0.95, 3.1, zA + 0.2] });
      add({ mat: W, size: [0.75, 0.75, 0.75], pos: [0, 3.175, zB + 0.1], flag: true });
      // 앞쪽 작은 초소 (앞 판자 일부를 가림)
      add({ mat: S, size: [0.8, 0.8, 0.8], pos: [-0.9, 0.4, -22.6] });
      add({ mat: W, size: [0.6, 0.6, 0.6], pos: [-0.9, 1.1, -22.6] });
      return { bridge: { planks, near, far, nearZ, farZ } };
    },
  },
];
