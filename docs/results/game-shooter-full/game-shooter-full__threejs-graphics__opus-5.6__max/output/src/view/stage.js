// 렌더러, 조명, 경기장을 소유합니다. 화질 단계와 해상도 자동 조절도 여기서 합니다.

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { damp } from '../util.js';
import { bakeArenaLight, createDeck } from './deck.js';
import { createEnvironment, createNoise, shared } from './materials.js';
import { Post } from './post.js';
import { createBeacons, createCrates, createDecals, createPerimeter, createReactor } from './props.js';
import { createSpace } from './space.js';

// 자동 조절 기준(평균 프레임 시간, ms)
//   slow: 이보다 길면 화질을 낮춤, fast: 이보다 짧으면 되돌려 봄, jump: 이보다 길면 여러 단계를 한 번에 내림
const TIERS = {
  high: { samples: 4, shadow: 2048, maxDpr: 2, pixels: 3.7e6, blasts: 2, slow: 17.9, fast: 17, jump: 40 },
  low: { samples: 2, shadow: 1024, maxDpr: 1.5, pixels: 1.15e6, blasts: 0, slow: 17.9, fast: 17, jump: 40 },
  // 그래픽 가속이 꺼져 CPU로 그리는 브라우저. 60fps는 나오지 않으므로 15fps를 지키는 선에서 또렷하게 그립니다.
  // 움직임이 적은 시작 화면에서는 titleStep보다 낮추지 않습니다.
  soft: { samples: 0, shadow: 1024, maxDpr: 2, pixels: 0.95e6, blasts: 0, slow: 66, fast: 0, jump: 66, titleStep: 2 },
};

// 프레임이 밀릴 때 내려가는 단계. 눈에 덜 띄는 것부터 줄입니다. cost: 첫 단계를 1로 본 그리기 부담
const STEPS = [
  { samples: 4, scale: 1, cost: 1 },
  { samples: 2, scale: 1, cost: 0.85 },
  { samples: 2, scale: 0.85, cost: 0.65 },
  { samples: 2, scale: 0.72, cost: 0.5 },
  { samples: 2, scale: 0.6, cost: 0.38 },
  { samples: 0, scale: 0.5, cost: 0.2 },
];

export class Stage {
  constructor(canvas, world, { quality = 'high', font }) {
    this.world = world;
    this.tier = TIERS[quality];
    this.quality = quality;
    this.canvas = canvas;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.renderer = renderer;
    renderer.toneMapping = THREE.NoToneMapping; // 톤맵은 마지막 합성에서 한 번만
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.info.autoReset = false;

    this.scene = new THREE.Scene();
    this.scene.background = null;
    this.overlay = new THREE.Scene(); // 후처리 뒤에 그리는 화면 표식
    this.overlayCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
    this.camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 16 / 9, 0.3, 700);

    shared.uNoise.value = createNoise();
    shared.uBake.value = bakeArenaLight(renderer, world.arena);
    this.scene.environment = createEnvironment(renderer);
    this.scene.environmentIntensity = 0.62;

    this.setupLights();

    this.deck = createDeck();
    this.crates = createCrates(world.arena);
    this.reactor = createReactor();
    this.beacons = createBeacons();
    this.perimeter = createPerimeter();
    this.decals = createDecals(world.arena, font);
    this.space = createSpace();
    this.scene.add(
      this.deck,
      this.crates,
      this.reactor.group,
      this.beacons.group,
      this.perimeter,
      this.decals,
      this.space.group,
    );

    this.post = new Post(renderer, { samples: this.tier.samples });
    // 자동 화질 조절 상태
    this.step = 0;
    this.adaptOff = false;
    this.sum = 0;
    this.count = 0;
    this.long = 0; // 이어진 긴 프레임 수
    this.skip = 1000; // 재지 않고 넘길 시간(ms)
    this.good = 0;
    this.patience = 6;
    this.slowFrom = null;
    this.alarm = 0; // 웨이브 시작 때 비상등이 빨라졌다가 가라앉음
    this.beaconAngle = 0;
    this.time = 0;
  }

  setupLights() {
    const s = this.scene;
    // 점광원은 순서가 약속입니다: 반응로, 비상등 4개, 총구, 폭발(재질 셰이더가 순번으로 구분).
    this.reactorLight = new THREE.PointLight('#2f74ff', 210, 19, 2);
    this.reactorLight.position.set(0, 2.5, 0);
    s.add(this.reactorLight);
    for (const b of CONFIG.arena.beacons) {
      const l = new THREE.PointLight('#ff2814', 62, 15, 2);
      l.position.set(b.x, 3.25, b.z);
      s.add(l);
    }
    this.muzzleLight = new THREE.PointLight('#5feaff', 0, 9, 2);
    s.add(this.muzzleLight);
    this.blastLights = Array.from({ length: this.tier.blasts }, () => {
      const l = new THREE.PointLight('#ffb070', 0, 13, 2);
      s.add(l);
      return { light: l, life: 0, max: 1, power: 0 };
    });

    const key = new THREE.DirectionalLight('#d3deeb', 1.95);
    key.position.set(-15, 27, -13);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(this.tier.shadow);
    const c = key.shadow.camera;
    c.left = c.bottom = -27;
    c.right = c.top = 27;
    c.near = 8;
    c.far = 62;
    key.shadow.bias = -0.0002;
    key.shadow.normalBias = 0.03;
    key.shadow.radius = 2.2;
    this.key = key;
    s.add(key, key.target);
    s.add(new THREE.HemisphereLight('#7386a0', '#15110f', 0.46));
  }

  /** 짧은 폭발 섬광(풀 재사용) */
  blast(x, y, z, power = 60, life = 0.22, color = '#ffb070') {
    let slot = this.blastLights[0];
    for (const b of this.blastLights) if (b.life < slot.life) slot = b;
    if (!slot) return;
    slot.light.position.set(x, y, z);
    slot.light.color.set(color);
    slot.life = slot.max = life;
    slot.power = power;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.world.view.setAspect(width / height);
    const dpr = Math.min(window.devicePixelRatio || 1, this.tier.maxDpr);
    const budget = Math.min(1, Math.sqrt(this.tier.pixels / (width * height * dpr * dpr)));
    this.pixelRatio = dpr * budget * STEPS[this.step].scale;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height, false);
    const w = Math.max(2, Math.floor(width * this.pixelRatio));
    const h = Math.max(2, Math.floor(height * this.pixelRatio));
    this.post.setSize(w, h);
  }

  /**
   * 60fps를 지키기 위한 자동 조절. 프레임이 밀리면 STEPS를 한 칸씩 내려가고, 여유가 이어지면 되돌아옵니다.
   * 두 칸을 내려도 빨라지지 않으면(절전 모드의 30fps 제한 등) 원래 화질로 돌리고 더는 건드리지 않습니다.
   */
  adapt(ms, title = false) {
    if (this.adaptOff) return;
    // 한두 번 튀는 긴 프레임(탭 전환 등)은 빼고, 이어질 때만 정말 느린 것으로 봅니다.
    this.long = ms > 100 ? this.long + 1 : 0;
    if (ms > 100 && this.long < 3) return;
    if (this.skip > 0) {
      this.skip -= ms;
      return;
    }
    this.sum += ms;
    this.count++;
    if (this.sum < 1250) return;
    const avg = this.sum / this.count;
    this.sum = this.count = 0;
    const { slow, fast, jump } = this.tier;
    if (avg > slow) {
      this.good = 0;
      if (!this.slowFrom) this.slowFrom = { avg, step: this.step };
      else if (this.step - this.slowFrom.step >= 2 && avg > this.slowFrom.avg * 0.92) {
        this.adaptOff = true;
        this.setStep(this.slowFrom.step);
        return;
      }
      const last = (title && this.tier.titleStep) || STEPS.length - 1;
      let next = this.step + 1;
      // 크게 밀리면 한 칸씩 기다리지 않고 감당할 수 있는 단계로 바로 내려갑니다.
      if (avg > jump) while (next < last && (avg * STEPS[next].cost) / STEPS[this.step].cost > slow) next++;
      this.setStep(Math.min(next, last));
      return;
    }
    this.slowFrom = null;
    if (avg < fast && this.step > 0 && ++this.good >= this.patience) {
      this.patience *= 2; // 되돌렸다가 또 밀리는 일을 반복하지 않게
      this.setStep(this.step - 1);
    }
  }

  setStep(step) {
    if (step === this.step) return;
    this.step = step;
    this.good = 0;
    this.skip = 330; // 화면 버퍼를 새로 만드는 동안의 프레임은 재지 않습니다
    this.post.samples = Math.min(this.tier.samples, STEPS[step].samples);
    this.resize(this.width, this.height);
  }

  update(dt) {
    this.time += dt;
    shared.uTime.value = this.time;
    this.alarm = damp(this.alarm, 0, 0.9, dt);
    this.beaconAngle += dt * (1.15 + 3.4 * this.alarm);
    this.beacons.update(this.beaconAngle);
    shared.uBeaconMix.value.set(0.42 + 0.3 * this.alarm, 2.2 + 1.4 * this.alarm);
    const t = this.time;
    shared.uReactor.value = 1 + 0.06 * Math.sin(t * 2.1) + 0.03 * Math.sin(t * 7.3);
    this.reactor.update(dt);
    for (const b of this.blastLights) {
      if (b.life > 0) {
        b.life = Math.max(0, b.life - dt);
        const k = b.life / b.max;
        b.light.intensity = b.power * k * k;
      }
    }
  }

  render() {
    this.renderer.info.reset();
    this.space.update(this.camera);
    this.post.render(this.scene, this.camera, this.time);
    if (this.overlay.children.length) this.renderer.render(this.overlay, this.overlayCamera);
  }
}
