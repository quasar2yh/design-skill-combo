import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COLORS } from '../game/config';

/**
 * Maintenance robot R-7. Lower body (tracked chassis) faces the move direction,
 * upper body (torso + arm cannon) faces the aim point. Forward is local +Z.
 */
export class RobotModel {
  readonly root = new THREE.Group();
  readonly lower = new THREE.Group();
  readonly upper = new THREE.Group();
  readonly muzzle = new THREE.Object3D();
  private readonly treads: THREE.Mesh[] = [];
  private readonly visorMat: THREE.MeshStandardMaterial;
  private readonly bodyMats: THREE.MeshStandardMaterial[] = [];

  constructor() {
    const shell = new THREE.MeshStandardMaterial({ color: 0xd9dee4, roughness: 0.42, metalness: 0.35 });
    const accent = new THREE.MeshStandardMaterial({ color: 0xe8b52a, roughness: 0.5, metalness: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x26292f, roughness: 0.6, metalness: 0.7 });
    const joint = new THREE.MeshStandardMaterial({ color: 0x4a4f58, roughness: 0.4, metalness: 0.85 });
    this.visorMat = new THREE.MeshStandardMaterial({
      color: 0x062a30,
      emissive: COLORS.playerBullet,
      emissiveIntensity: 2.6,
      roughness: 0.15,
    });
    this.bodyMats.push(shell, accent, dark, joint);

    // --- lower: tracked chassis ---
    const treadGeo = new RoundedBoxGeometry(0.34, 0.42, 1.1, 2, 0.12);
    for (const side of [-1, 1]) {
      const tread = new THREE.Mesh(treadGeo, dark);
      tread.position.set(side * 0.42, 0.24, 0);
      tread.castShadow = true;
      this.lower.add(tread);
      this.treads.push(tread);
      const guard = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.1, 1.0, 1, 0.04), accent);
      guard.position.set(side * 0.42, 0.48, 0);
      this.lower.add(guard);
    }
    const hip = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.3, 0.7, 2, 0.08), joint);
    hip.position.y = 0.5;
    hip.castShadow = true;
    this.lower.add(hip);
    this.root.add(this.lower);

    // --- upper: torso, head, arms ---
    this.upper.position.y = 0.72;
    const torso = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.62, 0.66, 3, 0.14), shell);
    torso.position.y = 0.32;
    torso.castShadow = true;
    this.upper.add(torso);
    const chestPlate = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.28, 0.1, 2, 0.04), accent);
    chestPlate.position.set(0, 0.3, 0.33);
    this.upper.add(chestPlate);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.68), dark);
    stripe.position.y = 0.12;
    this.upper.add(stripe);

    const head = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.3, 0.42, 2, 0.1), shell);
    head.position.set(0, 0.78, 0.02);
    head.castShadow = true;
    this.upper.add(head);
    const visor = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.1, 0.08, 1, 0.03), this.visorMat);
    visor.position.set(0, 0.8, 0.23);
    this.upper.add(visor);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.5, 6), joint);
    antenna.position.set(-0.16, 1.1, -0.12);
    this.upper.add(antenna);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), this.visorMat);
    tip.position.set(-0.16, 1.36, -0.12);
    this.upper.add(tip);

    // backpack with coolant tanks
    const pack = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.5, 0.26, 2, 0.06), dark);
    pack.position.set(0, 0.36, -0.42);
    pack.castShadow = true;
    this.upper.add(pack);
    for (const side of [-1, 1]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.46, 10), accent);
      tank.position.set(side * 0.2, 0.38, -0.58);
      this.upper.add(tank);
    }

    // right arm: cannon
    const shoulderR = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), joint);
    shoulderR.position.set(0.55, 0.44, 0);
    this.upper.add(shoulderR);
    const cannonBody = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.24, 0.62, 2, 0.06), shell);
    cannonBody.position.set(0.6, 0.38, 0.28);
    cannonBody.castShadow = true;
    this.upper.add(cannonBody);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.5, 10), dark);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0.6, 0.38, 0.78);
    this.upper.add(barrel);
    const barrelRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 6, 14), this.visorMat);
    barrelRing.position.set(0.6, 0.38, 0.98);
    this.upper.add(barrelRing);
    this.muzzle.position.set(0.6, 0.38, 1.08);
    this.upper.add(this.muzzle);

    // left arm: maintenance claw
    const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), joint);
    shoulderL.position.set(-0.55, 0.44, 0);
    this.upper.add(shoulderL);
    const forearm = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.2, 0.48, 2, 0.05), shell);
    forearm.position.set(-0.6, 0.32, 0.2);
    forearm.castShadow = true;
    this.upper.add(forearm);
    for (const side of [-1, 1]) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.22), joint);
      finger.position.set(-0.6 + side * 0.06, 0.32, 0.52);
      finger.rotation.y = side * 0.25;
      this.upper.add(finger);
    }
    this.root.add(this.upper);
    this.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
  }

  /** Builds a translucent silhouette copy used for dash afterimages. */
  createGhost(material: THREE.Material): THREE.Group {
    const ghost = this.root.clone(true);
    ghost.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.material = material;
        m.castShadow = false;
      }
    });
    return ghost;
  }

  animate(time: number, speed01: number): void {
    // tread wobble + idle bob
    const bob = Math.sin(time * (6 + speed01 * 10)) * 0.02 * (0.4 + speed01);
    this.upper.position.y = 0.72 + bob;
    for (let i = 0; i < this.treads.length; i += 1) {
      this.treads[i].position.y = 0.24 + Math.sin(time * 22 + i * Math.PI) * 0.012 * speed01;
    }
    this.visorMat.emissiveIntensity = 2.2 + Math.sin(time * 3) * 0.4;
  }

  setHurtTint(amount: number): void {
    for (const m of this.bodyMats) {
      m.emissive.setRGB(amount * 1.4, amount * 0.15, amount * 0.1);
    }
  }
}
