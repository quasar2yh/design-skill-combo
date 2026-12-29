// 개발 패널. 주소 끝에 ?debug를 붙였을 때만 불러옵니다.
// 콘솔에서 window.__game으로 게임 전체(world, view, hud …)를 만질 수 있습니다.

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { BULLET } from './sim/bullets.js';
import { TOTAL_WAVES } from './sim/director.js';
import { TYPE } from './sim/enemies.js';

const STRESS = { enemies: 60, bullets: 300 };

export function attachDebug(game) {
  const { world, view } = game;
  window.__game = game;
  const panel = document.createElement('div');
  panel.style.cssText =
    'position:absolute;right:12px;top:110px;z-index:9;width:214px;padding:10px 12px;border-radius:6px;background:rgba(9,11,13,.86);font:500 12px/1.5 var(--body);color:#ece5d2';
  panel.innerHTML = '<pre style="font:inherit;white-space:pre-wrap;margin-bottom:8px"></pre>';
  const info = panel.firstElementChild;
  document.body.append(panel);

  const button = (label, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.tabIndex = -1;
    b.style.cssText = 'margin:0 4px 4px 0;padding:3px 8px;border-radius:4px;background:#ece5d2;color:#14171b;font-weight:700';
    b.addEventListener('click', () => {
      fn(b);
      b.blur();
    });
    panel.append(b);
    return b;
  };
  const toggles = [];
  const paint = () => toggles.forEach(([b, get]) => (b.style.opacity = get() ? 1 : 0.45));
  const toggle = (label, get, set) => {
    toggles.push([
      button(label, () => {
        set(!get());
        paint();
      }),
      get,
    ]);
    paint();
  };

  // 웨이브 건너뛰기
  for (let n = 1; n <= TOTAL_WAVES; n++) {
    button(n === TOTAL_WAVES ? '보스' : `W${n}`, () => {
      if (game.state !== 'play') return;
      world.enemies.clear();
      world.bullets.clear();
      world.boss.reset();
      view.bossView.reset();
      world.director.beginWave(n);
    });
  }
  toggle('무적', () => world.god, (v) => (world.god = v));

  // 성능 예산 시험: 적 60기와 탄 300발을 계속 유지합니다.
  let stress = false;
  toggle('부하 60+300', () => stress, (v) => {
    stress = v;
    world.god = v;
  });
  const topUp = () => {
    const rng = world.rng;
    const kinds = [TYPE.CHARGER, TYPE.CHARGER, TYPE.MINI, TYPE.SNIPER, TYPE.SPLITTER];
    while (world.enemies.list.length < STRESS.enemies) {
      const a = rng.range(0, Math.PI * 2);
      const r = rng.range(5, 17);
      const e = world.enemies.spawn(kinds[world.enemies.list.length % kinds.length], Math.sin(a) * r, Math.cos(a) * r);
      if (!e) break;
      e.inside = true;
      e.hp = 40;
    }
    while (world.bullets.n < STRESS.bullets) {
      const a = rng.range(0, Math.PI * 2);
      const mine = world.bullets.n % 2 === 0;
      const v = mine ? 9 : 5;
      const x = world.player.x + rng.range(-9, 9);
      const z = world.player.z + rng.range(-7, 7);
      world.bullets.spawn(mine ? BULLET.PLAYER : BULLET.ORB, x, z, Math.sin(a) * v, Math.cos(a) * v, 2.5, 0.16, 0);
    }
  };

  // 화면 분리 보기
  const post = view.stage.post;
  toggle('블룸', () => post.bloomOn, (v) => {
    post.bloomOn = v;
    post.u.uBloom.value = v ? 0.5 : 0;
  });
  toggle('그림자', () => view.stage.key.castShadow, (v) => (view.stage.key.castShadow = v));
  toggle('자동 화질', () => !view.stage.adaptOff, (v) => (view.stage.adaptOff = !v));

  // 판정 보기: 피격 판정, 부딪힘 반지름, 탄 반지름, 상자
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#7dff6a', depthTest: false, transparent: true, toneMapped: false }));
  lines.frustumCulled = false;
  lines.renderOrder = 99;
  lines.visible = false;
  view.stage.scene.add(lines);
  toggle('판정 보기', () => lines.visible, (v) => (lines.visible = v));
  const drawHitboxes = () => {
    const p = [];
    const y = CONFIG.weapon.muzzleHeight;
    const circle = (x, z, r, n = 18) => {
      for (let i = 0; i < n; i++) {
        for (const k of [i, i + 1]) p.push(x + Math.sin((k / n) * Math.PI * 2) * r, y, z + Math.cos((k / n) * Math.PI * 2) * r);
      }
    };
    circle(world.player.x, world.player.z, CONFIG.player.hitRadius);
    for (const e of world.enemies.list) circle(e.x, e.z, e.r);
    if (world.boss.active) circle(world.boss.x, world.boss.z, world.boss.r, 36);
    const b = world.bullets;
    for (let i = 0; i < b.n; i++) circle(b.x[i], b.z[i], b.radius[i], 8);
    circle(0, 0, CONFIG.arena.reactorRadius, 36);
    lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  };

  let t = 0;
  let cpu = 0;
  const advance = game.advance.bind(game);
  game.advance = (dt) => {
    if (stress && game.state === 'play') topUp();
    if (lines.visible) drawHitboxes();
    const t0 = performance.now();
    advance(dt);
    cpu += (performance.now() - t0 - cpu) * 0.1;
    t += dt;
    if (t < 0.25) return;
    t = 0;
    const r = view.stage.renderer.info.render;
    info.textContent = [
      `${(1000 / game.stats.ms).toFixed(0)}fps (${game.stats.ms.toFixed(1)}ms), CPU ${cpu.toFixed(1)}ms`,
      `드로우콜 ${r.calls}, 삼각형 ${(r.triangles / 1000).toFixed(0)}k`,
      `적 ${world.enemies.list.length}, 탄 ${world.bullets.n}, 해상도 ×${view.stage.pixelRatio.toFixed(2)} MSAA ${view.stage.post.samples}`,
      `${game.state}/${world.phase}, 시간 ${world.time.toFixed(1)}초, 화질 ${view.stage.quality}`,
    ].join('\n');
  };
}
