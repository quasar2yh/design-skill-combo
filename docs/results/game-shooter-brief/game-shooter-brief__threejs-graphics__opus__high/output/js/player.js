import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 방어 요원: 호버 부츠를 신은 정비 요원. 전방 = +Z.
export function buildPlayer() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const suit = new THREE.MeshStandardMaterial({ color: 0xd8dce1, roughness: 0.45, metalness: 0.2 });
  const accent = new THREE.MeshStandardMaterial({ color: 0x1c8fd6, roughness: 0.4, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x272c33, roughness: 0.55, metalness: 0.7 });
  const visorMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.6, 3.4) });
  const thrMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.0, 3.5) });
  const muzzleMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 1) });

  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.17, 0.85, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.5, 4, 10), suit);
    leg.position.y = -0.38;
    const boot = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.16, 0.34, 2, 0.05), dark);
    boot.position.set(0, -0.72, 0.04);
    const bootGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 12), thrMat);
    bootGlow.position.set(0, -0.81, 0.02);
    hip.add(leg, boot, bootGlow);
    body.add(hip);
    legs.push(hip);
  }
  const pelvis = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.22, 0.32, 2, 0.06), dark);
  pelvis.position.y = 0.9;
  const torso = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.62, 0.42, 3, 0.1), suit);
  torso.position.y = 1.3;
  const chest = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.3, 0.08, 2, 0.03), accent);
  chest.position.set(0, 1.38, 0.21);
  const pack = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.6, 0.28, 2, 0.06), dark);
  pack.position.set(0, 1.32, -0.33);
  const nozzles = [];
  for (const sx of [-1, 1]) {
    const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.2, 12), dark);
    nz.position.set(sx * 0.16, 0.98, -0.38);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 12), thrMat);
    fl.position.set(sx * 0.16, 0.87, -0.38);
    body.add(nz, fl);
    nozzles.push(fl);
  }
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), suit);
  helmet.position.y = 1.83;
  const visor = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.11, 0.12, 2, 0.04), visorMat);
  visor.position.set(0, 1.85, 0.2);
  const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), accent);
  shoulderL.position.set(-0.42, 1.55, 0);
  const shoulderR = shoulderL.clone();
  shoulderR.position.x = 0.42;
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8), suit);
  armL.position.set(-0.44, 1.2, 0.12);
  armL.rotation.x = -0.6;
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.4, 4, 8), suit);
  armR.position.set(0.42, 1.3, 0.2);
  armR.rotation.x = -1.3;
  // 소총
  const gun = new THREE.Group();
  gun.position.set(0.3, 1.25, 0.45);
  const gBody = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.2, 0.7, 2, 0.04), dark);
  const gBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.45, 10), dark);
  gBarrel.rotation.x = Math.PI / 2;
  gBarrel.position.z = 0.55;
  const gStripe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.04, 0.4), accent);
  gStripe.position.set(0, 0.1, 0.05);
  const gTip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 10), muzzleMat);
  gTip.rotation.x = Math.PI / 2;
  gTip.position.z = 0.78;
  gun.add(gBody, gBarrel, gStripe, gTip);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0, 0.85);
  gun.add(muzzle);
  body.add(pelvis, torso, chest, pack, helmet, visor, shoulderL, shoulderR, armL, armR, gun);
  body.traverse((o) => { if (o.isMesh && !(o.material.isMeshBasicMaterial)) { o.castShadow = true; } });

  // 호버 패드 빛 (바닥 원형)
  const padMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.2, 2.0), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  const pad = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 40), padMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.02;
  root.add(pad);

  // 무적/대시 보호막
  const shieldMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color(0.4, 1.6, 3.0) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform float uA; uniform vec3 uC; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)),2.0); float fall = smoothstep(0.85,0.0,f); gl_FragColor = vec4(uC*(f*1.3)*fall*uA, 1.0); }',
  });
  const shield = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16), shieldMat);
  shield.position.y = 1.1;
  shield.visible = false;
  root.add(shield);

  // 조준 레이저 (가는 가산 띠)
  const laserMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.25, 0.2), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  const laserGeo = new THREE.PlaneGeometry(0.035, 1);
  laserGeo.rotateX(-Math.PI / 2);
  laserGeo.translate(0, 0, 0.5);
  const laser = new THREE.Mesh(laserGeo, laserMat);
  laser.position.set(0.3, 1.25, 1.3);
  body.add(laser);

  const light = new THREE.PointLight(0xffb070, 0, 9, 2);
  light.position.set(0.3, 1.4, 1.4);
  body.add(light);

  return {
    root, body, legs, gun, muzzle, shield, shieldMat, pad, padMat, nozzles, thrMat, laser, light,
    animate(t, speed01, firing, dt) {
      const sw = Math.sin(t * 11) * 0.55 * speed01;
      legs[0].rotation.x = sw;
      legs[1].rotation.x = -sw;
      body.position.y = 0.06 + Math.sin(t * 3) * 0.03 + Math.abs(Math.sin(t * 11)) * 0.04 * speed01;
      body.rotation.x = speed01 * 0.08;
      const thr = 0.6 + speed01 * 0.8 + Math.sin(t * 40) * 0.15;
      thrMat.color.setRGB(0.5 * thr, 2.0 * thr, 3.5 * thr);
      padMat.opacity = 0.35 + 0.15 * Math.sin(t * 5);
      gun.position.z = 0.45 - (firing ? Math.max(0, Math.sin(t * 60)) * 0.05 : 0);
      light.intensity = firing ? 10 + Math.random() * 8 : Math.max(0, light.intensity - dt * 80);
    },
  };
}
