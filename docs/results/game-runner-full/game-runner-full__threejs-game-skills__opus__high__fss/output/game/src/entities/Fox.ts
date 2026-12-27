import * as THREE from 'three';
import {
  FAST_FALL_SPEED,
  FOX_HALF_DEPTH,
  FOX_HALF_WIDTH,
  FOX_SLIDE_HEIGHT,
  FOX_STAND_HEIGHT,
  GRAVITY,
  JUMP_BUFFER,
  JUMP_VELOCITY,
  LANE_CHANGE_TIME,
  LANE_WIDTH,
  SLIDE_TIME,
} from '../game/config';
import { PALETTE, createRimMaterial, getGlowTexture } from '../world/materials';
import { buildFoxGeometries } from './FoxModel';

export type FoxEvent = 'jump' | 'land' | 'slide' | 'lane' | 'bump' | 'fastFall';

export interface Box {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

const FOX_SCALE = 1.12; // visual only; the hurtbox stays at the tuned size

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

type FlashMaterial = { material: THREE.MeshStandardMaterial; baseEmissive: THREE.Color; baseIntensity: number };

export class Fox {
  readonly group = new THREE.Group();
  /**
   * Everything that blinks (model, contact shadow, aura). The point light stays
   * on `group` so blinking never changes the scene's light count: hiding the
   * whole group dropped the light and forced every lit material to compile a
   * new shader variant on the first hit (a ~1.3 s freeze on an Intel iGPU).
   */
  readonly blink = new THREE.Group();
  private shown = true;
  readonly events: FoxEvent[] = [];
  readonly hurtbox: Box = { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 };
  readonly tailTipWorld = new THREE.Vector3();

  lane = 0;
  x = 0;
  y = 0;
  vy = 0;
  grounded = true;
  slideTimer = 0;

  private laneFromX = 0;
  private laneT = 1;
  private slideQueued = false;
  private jumpBuffer = 0;
  private runPhase = 0;
  private slideBlend = 0;
  private squashFrom = 1;
  private squashT = 1;
  private squashDuration = 0.2;
  private hitFlash = 0;
  private stumble = 0; // 1 → 0 knock-back pose after a hit
  private glowPulse = 0; // 1 → 0 tail flare on firefly pickup
  private tailGlow!: THREE.Sprite;
  private time = 0;

  private readonly visual = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly ears: THREE.Object3D[] = [];
  private readonly tail: THREE.Group[] = [];
  private readonly tailTip: THREE.Object3D;
  private readonly aura: THREE.Mesh;
  private readonly auraMaterial: THREE.ShaderMaterial;
  private readonly flashMaterials: FlashMaterial[] = [];
  private readonly light: THREE.PointLight;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly extraMaterials: THREE.Material[] = [];
  private readonly contact: THREE.Mesh;

  constructor() {
    const g = buildFoxGeometries();
    [g.torso, g.neck, g.head, g.cheek, g.ear, g.earInner, g.frontLeg, g.hindLeg, ...g.tail, g.tailTip, g.eye, g.crescent, g.swirl, g.spine].forEach((geo) => this.geo(geo));
    // Material zones: one vertex-coloured fur material (orange / cream / black
    // socks baked per vertex + fine fur streaks), a glowing spirit tip, and
    // moon-white spirit markings that echo the HUD's moon motif.
    const fur = createRimMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 }, 0.26, 2.8, new THREE.Color('#ffd9b0'), { nearFade: false });
    this.flashMaterials.push({ material: fur, baseEmissive: new THREE.Color('#000000'), baseIntensity: 0 });
    const spirit = new THREE.MeshStandardMaterial({ color: '#f6ead6', roughness: 0.7, emissive: '#ffd59a', emissiveIntensity: 0.6 });
    this.flashMaterials.push({ material: spirit, baseEmissive: new THREE.Color('#ffd59a'), baseIntensity: 0.6 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: PALETTE.moon.clone().multiplyScalar(2.2) });
    const markMat = new THREE.MeshBasicMaterial({ color: PALETTE.moon.clone().multiplyScalar(1.3) });
    this.extraMaterials.push(eyeMat, markMat);

    const mesh = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      parent: THREE.Object3D,
      name: string,
      p: [number, number, number] = [0, 0, 0],
      r: [number, number, number] = [0, 0, 0],
      sc: [number, number, number] = [1, 1, 1],
      shadow = true,
    ) => {
      const m = new THREE.Mesh(geometry, material);
      m.name = name;
      m.position.set(...p);
      m.rotation.set(...r);
      m.scale.set(...sc);
      m.castShadow = shadow;
      parent.add(m);
      return m;
    };

    this.group.add(this.blink);
    this.blink.add(this.visual);
    // Soft contact shadow: keeps the fox planted and shows height during jumps.
    this.contact = new THREE.Mesh(
      this.geo(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)),
      new THREE.MeshBasicMaterial({ color: '#000000', map: getGlowTexture(), transparent: true, opacity: 0.55, depthWrite: false }),
    );
    this.contact.name = 'contactShadow';
    this.contact.renderOrder = 1;
    this.extraMaterials.push(this.contact.material as THREE.Material);
    this.blink.add(this.contact);
    this.visual.add(this.body);
    this.body.position.set(0, 0.52, 0);
    mesh(g.torso, fur, this.body, 'torso');
    mesh(g.neck, fur, this.body, 'neck');
    mesh(g.spine, markMat, this.body, 'spiritSpine', [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    for (const side of [-1, 1]) {
      // Lies on the upper haunch, facing up-and-out so the chase camera sees the arc.
      const swirl = mesh(g.swirl, markMat, this.body, side < 0 ? 'spiritSwirlL' : 'spiritSwirlR', [side * 0.15, 0.165, 0.28], [0, 0, 0], [1, 1, 1], false);
      swirl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(side * 0.75, 1, 0.15).normalize());
    }

    // Head
    this.head.position.set(0, 0.3, -0.56);
    this.body.add(this.head);
    mesh(g.head, fur, this.head, 'head');
    mesh(g.cheek, fur, this.head, 'cheekRuff');
    for (const side of [-1, 1]) {
      mesh(g.eye, eyeMat, this.head, side < 0 ? 'eyeL' : 'eyeR', [side * 0.088, 0.035, -0.13], [0, side * 0.3, -side * 0.38], [0.032, 0.019, 0.02], false);
    }
    mesh(g.crescent, markMat, this.head, 'spiritCrescent', [0, 0.167, 0.02], [-Math.PI / 2 + 0.25, 0, 0], [1, 1, 1], false);
    for (const side of [-1, 1]) {
      const ear = new THREE.Group();
      ear.name = side < 0 ? 'earL' : 'earR';
      ear.position.set(side * 0.095, 0.11, 0.03);
      ear.rotation.z = -side * 0.24;
      mesh(g.ear, fur, ear, 'earOuter');
      mesh(g.earInner, fur, ear, 'earInner', [0, 0.01, 0]);
      this.head.add(ear);
      this.ears.push(ear);
    }

    // Legs (pivot at hip/shoulder): tapered fur → black socks, bent hocks.
    const legSpots: Array<[number, number, number]> = [
      [-0.12, 0.44, -0.3],
      [0.12, 0.44, -0.3],
      [-0.13, 0.46, 0.32],
      [0.13, 0.46, 0.32],
    ];
    legSpots.forEach(([lx, ly, lz], i) => {
      const leg = new THREE.Group();
      leg.position.set(lx, ly, lz);
      mesh(i < 2 ? g.frontLeg : g.hindLeg, fur, leg, `leg${i}`);
      this.visual.add(leg);
      this.legs.push(leg);
    });

    // Brush tail: nested chain so sway accumulates toward the glowing tip.
    let parent: THREE.Object3D = this.body;
    const tailLens = [0.22, 0.26, 0.25, 0.22];
    tailLens.forEach((_len, index) => {
      const seg = new THREE.Group();
      seg.name = `tail${index}`;
      if (index === 0) {
        seg.position.set(0, 0.08, 0.48);
        seg.rotation.x = -0.55;
      } else {
        seg.position.set(0, 0, tailLens[index - 1]);
        seg.rotation.x = 0.12;
      }
      mesh(g.tail[index], fur, seg, `tailFur${index}`);
      if (index === 3) mesh(g.tailTip, spirit, seg, 'tailSpiritTip');
      parent.add(seg);
      this.tail.push(seg);
      parent = seg;
    });
    this.tailTip = new THREE.Object3D();
    this.tailTip.position.set(0, 0, 0.24);
    parent.add(this.tailTip);

    // Soft glow sprite on the tail tip so the bloom has a body to grow from.
    const tailGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: new THREE.Color('#ffcf8a').multiplyScalar(0.32),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    tailGlow.scale.setScalar(0.3);
    this.tailTip.add(tailGlow);
    this.tailGlow = tailGlow;

    // Warm spirit light pooled around the fox.
    this.light = new THREE.PointLight('#ffc27a', 5, 7, 1.6);
    this.light.position.set(0, 1.7, -0.6);
    this.group.add(this.light);

    // Moon blessing aura (hidden until power-up).
    // Fresnel shell: clear in the middle, moonlit at the silhouette.
    this.auraMaterial = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: PALETTE.moon.clone().multiplyScalar(1.1) }, uStrength: { value: 1 } },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uStrength;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.0);
          gl_FragColor = vec4(uColor * f * uStrength, f * 0.55 * uStrength);
        }`,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.aura = new THREE.Mesh(this.geo(new THREE.IcosahedronGeometry(1, 2)), this.auraMaterial);
    this.aura.scale.set(0.75, 0.7, 1.05);
    this.aura.position.set(0, 0.6, 0);
    this.aura.visible = false;
    this.blink.add(this.aura);

    this.reset();
  }

  reset(): void {
    this.lane = 0;
    this.prevLane = 0;
    this.lastDroppedJump = -10;
    this.x = 0;
    this.laneFromX = 0;
    this.laneT = 1;
    this.y = 0;
    this.vy = 0;
    this.grounded = true;
    this.slideTimer = 0;
    this.slideQueued = false;
    this.jumpBuffer = 0;
    this.slideBlend = 0;
    this.squashT = 1;
    this.hitFlash = 0;
    this.stumble = 0;
    this.glowPulse = 0;
    this.events.length = 0;
    this.setShown(true);
    this.group.position.set(0, 0, 0);
    this.group.rotation.set(0, 0, 0);
    this.visual.scale.setScalar(FOX_SCALE);
    this.setAura(0, false);
    this.applyFlash();
    this.updateHurtbox();
  }

  get sliding(): boolean {
    return this.slideTimer > 0;
  }

  /** True while easing between lanes. */
  get laneChanging(): boolean {
    return this.laneT < LANE_CHANGE_TIME;
  }

  /** Anim-clock time of the last buffered jump that expired before landing. */
  private lastDroppedJump = -10;

  droppedJumpWithin(seconds: number): boolean {
    return this.time - this.lastDroppedJump < seconds;
  }

  /** Lane the fox is leaving during a lane change (-1..1). */
  prevLane = 0;

  moveLane(dir: -1 | 1): void {
    const target = Math.max(-1, Math.min(1, this.lane + dir));
    if (target === this.lane) {
      this.events.push('bump');
      return;
    }
    this.laneFromX = this.x;
    this.prevLane = this.lane;
    this.lane = target;
    this.laneT = 0;
    this.events.push('lane');
  }

  jump(): void {
    if (this.grounded) {
      this.doJump();
    } else {
      // Spec: a press up to 120 ms before landing fires on touchdown.
      this.jumpBuffer = JUMP_BUFFER;
      this.slideQueued = false;
    }
  }

  slide(): void {
    if (this.grounded) {
      this.startSlide();
    } else {
      // Spec: in the air, drop quickly and then slide.
      this.slideQueued = true;
      this.jumpBuffer = 0;
      if (this.vy > -FAST_FALL_SPEED) this.vy = -FAST_FALL_SPEED;
      this.events.push('fastFall');
    }
  }

  flashHit(): void {
    this.hitFlash = 0.32;
    this.stumble = 1;
  }

  /** Tail flare + light swell when a firefly is absorbed (stronger at higher combo). */
  pulseGlow(strength: number): void {
    this.glowPulse = Math.max(this.glowPulse, Math.min(1, strength));
  }

  /** Blink visibility (i-frames, dying). Keeps the light in the scene, dimmed to 0. */
  setShown(visible: boolean): void {
    this.shown = visible;
    this.blink.visible = visible;
    if (!visible) this.light.intensity = 0;
  }

  get isShown(): boolean {
    return this.shown;
  }

  setAura(level: number, visible: boolean): void {
    this.aura.visible = visible && level > 0;
    this.auraMaterial.uniforms.uStrength.value = 0.6 + 0.4 * level;
  }

  update(dt: number, speed: number, animDt: number): void {
    this.time += animDt;
    // Lane movement: 0.15 s ease-out from wherever the fox currently is.
    if (this.laneT < LANE_CHANGE_TIME) {
      this.laneT = Math.min(LANE_CHANGE_TIME, this.laneT + dt);
      const k = easeOutCubic(this.laneT / LANE_CHANGE_TIME);
      this.x = this.laneFromX + (this.lane * LANE_WIDTH - this.laneFromX) * k;
    } else {
      this.x = this.lane * LANE_WIDTH;
    }

    // Vertical: exact constant-gravity integration (height 1.6 m, airtime 0.6 s).
    if (!this.grounded) {
      this.y += this.vy * dt - 0.5 * GRAVITY * dt * dt;
      this.vy -= GRAVITY * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
        this.events.push('land');
        this.squash(0.72, 0.22);
        if (this.slideQueued) {
          this.slideQueued = false;
          this.startSlide();
        } else if (this.jumpBuffer > 0) {
          this.doJump();
        }
      }
    }
    if (this.jumpBuffer > 0) {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      if (this.jumpBuffer === 0) this.lastDroppedJump = this.time;
    }
    if (this.slideTimer > 0) this.slideTimer = Math.max(0, this.slideTimer - dt);

    this.animate(dt, speed, animDt);
    this.updateHurtbox();
  }

  /** World-space hurtbox; the fox's z is always 0. */
  private updateHurtbox(): void {
    const height = this.sliding ? FOX_SLIDE_HEIGHT : FOX_STAND_HEIGHT;
    const box = this.hurtbox;
    box.minX = this.x - FOX_HALF_WIDTH;
    box.maxX = this.x + FOX_HALF_WIDTH;
    box.minY = this.y + 0.05;
    box.maxY = this.y + height;
    box.minZ = -FOX_HALF_DEPTH;
    box.maxZ = FOX_HALF_DEPTH;
  }

  private doJump(): void {
    this.grounded = false;
    this.vy = JUMP_VELOCITY;
    this.jumpBuffer = 0;
    this.slideTimer = 0;
    this.slideQueued = false;
    this.events.push('jump');
    this.squash(1.25, 0.2);
  }

  private startSlide(): void {
    this.slideTimer = SLIDE_TIME;
    this.events.push('slide');
    this.squash(0.86, 0.14);
  }

  private squash(scaleY: number, duration: number): void {
    this.squashFrom = scaleY;
    this.squashT = 0;
    this.squashDuration = duration;
  }

  private animate(dt: number, speed: number, animDt: number): void {
    // Squash & stretch (volume preserving, overshoots back through 1).
    let sy = 1;
    if (this.squashT < 1) {
      this.squashT = Math.min(1, this.squashT + dt / this.squashDuration);
      sy = this.squashFrom + (1 - this.squashFrom) * easeOutBack(this.squashT);
    }
    const sxz = 1 / Math.sqrt(Math.max(0.3, sy));
    const base = FOX_SCALE;
    this.visual.scale.set(sxz * base, sy * base, sxz * base);

    const slideTarget = this.sliding ? 1 : 0;
    this.slideBlend += (slideTarget - this.slideBlend) * Math.min(1, dt * 22);
    const sb = this.slideBlend;

    this.runPhase += animDt * (6 + speed * 0.55);
    const p = this.runPhase;
    const air = this.grounded ? 0 : 1;
    const ground = 1 - air;

    // Body
    const bob = ground * (1 - sb) * Math.abs(Math.sin(p)) * 0.07;
    const pitchAir = air * THREE.MathUtils.clamp(-this.vy * 0.03, -0.35, 0.35);
    this.body.position.y = 0.52 + bob - sb * 0.27;
    this.body.position.z = sb * -0.05;
    this.body.rotation.x = ground * (1 - sb) * Math.sin(p * 2) * 0.05 + pitchAir + sb * 0.08;
    this.body.scale.set(1, 1 - sb * 0.18, 1 + sb * 0.12);
    this.head.position.y = 0.3 - sb * 0.12;
    this.head.rotation.x = -pitchAir * 0.6 + sb * 0.15;
    for (const ear of this.ears) ear.rotation.x = sb * 0.9 + air * 0.4;

    // Legs: gallop on the ground, tuck in the air, stretch flat while sliding.
    for (let i = 0; i < 4; i += 1) {
      const front = i < 2;
      const offset = (i % 2) * 0.55 + (front ? 0 : Math.PI);
      const run = Math.sin(p + offset) * 0.95;
      const airPose = front ? -0.9 : 0.9;
      const slidePose = front ? -1.35 : 1.35;
      const angle = (run * ground + airPose * air) * (1 - sb) + slidePose * sb;
      this.legs[i].rotation.x = angle;
      this.legs[i].position.y = (front ? 0.44 : 0.46) - sb * 0.24;
    }

    // Tail sway; streams back while sliding, lifts on the way up.
    const sway = Math.sin(this.time * 5.2) * 0.22;
    for (let i = 0; i < this.tail.length; i += 1) {
      const seg = this.tail[i];
      seg.rotation.y = sway * (0.5 + i * 0.35) * (1 - sb * 0.6);
      if (i > 0) seg.rotation.x = 0.12 + Math.sin(this.time * 4 + i) * 0.06 + air * 0.08 - sb * 0.18;
    }
    this.tail[0].rotation.x = -0.55 + sb * 0.45 - air * 0.2;

    // Lean into lane changes.
    const laneVel = this.laneT < LANE_CHANGE_TIME ? Math.sign(this.lane * LANE_WIDTH - this.laneFromX) : 0;
    this.group.rotation.z += (-laneVel * 0.16 - this.group.rotation.z) * Math.min(1, dt * 14);
    this.group.rotation.y += (-laneVel * 0.22 - this.group.rotation.y) * Math.min(1, dt * 14);

    // Stumble: knocked back and up, then recovers over ~0.45 s (frozen during hitstop).
    if (this.stumble > 0) this.stumble = Math.max(0, this.stumble - dt / 0.45);
    const st = this.stumble * this.stumble;
    this.body.rotation.x -= st * 0.32;
    this.head.rotation.x -= st * 0.35;
    this.visual.rotation.z = Math.sin(this.stumble * 9) * st * 0.12;

    this.group.position.set(this.x, this.y + st * 0.08, st * 0.28);
    // Contact shadow stays on the ground; shrinks and fades with height.
    const lift = Math.min(1, this.y / 1.6);
    this.contact.position.set(0, -this.y - st * 0.08 + 0.015, 0.02);
    this.contact.scale.set(0.95 * (1 - lift * 0.45), 1, 1.55 * (1 - lift * 0.4));
    (this.contact.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - lift * 0.7) * (1 - sb * 0.2);

    // Aura pulse
    if (this.aura.visible) {
      const pulse = 1 + Math.sin(this.time * 8) * 0.04;
      this.aura.scale.set(0.75 * pulse, 0.7 * pulse, 1.05 * pulse);
    }

    // Hit flash: body flashes red, decaying over ~0.3 s.
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.applyFlash();

    if (this.glowPulse > 0) this.glowPulse = Math.max(0, this.glowPulse - animDt / 0.28);
    const gp = this.glowPulse;
    this.tailGlow.scale.setScalar(0.3 + gp * 0.32);
    this.light.intensity = this.shown ? 4.2 + Math.sin(this.time * 7) * 0.5 + gp * 3.2 : 0;
    this.tailTip.getWorldPosition(this.tailTipWorld);
  }

  private applyFlash(): void {
    const k = this.hitFlash > 0 ? Math.min(1, this.hitFlash / 0.2) : 0;
    for (const entry of this.flashMaterials) {
      if (k > 0) {
        entry.material.emissive.setRGB(1, 0.08, 0.04);
        entry.material.emissiveIntensity = entry.baseIntensity + 1.25 * k;
      } else {
        entry.material.emissive.copy(entry.baseEmissive);
        entry.material.emissiveIntensity = entry.baseIntensity;
      }
    }
  }

  /** Used by the hitstop freeze: re-applies the current flash without advancing time. */
  refreshFlash(): void {
    this.applyFlash();
  }

  private geo<T extends THREE.BufferGeometry>(geometry: T): T {
    this.geometries.push(geometry);
    return geometry;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.flashMaterials) m.material.dispose();
    for (const m of this.extraMaterials) m.dispose();
    this.auraMaterial.dispose();
  }
}
