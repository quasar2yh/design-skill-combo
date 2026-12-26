// 투명 우산을 든 코트 차림의 인물 (카메라를 등진 채 서 있음)
import * as THREE from 'three';
import { smooth } from './util.js';

export function buildFigure() {
  const root = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.55, metalness: 0.05 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.4 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x2a1e1a, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.35 });

  // 롱코트: 회전체 단면 (밑단 → 목)
  const coatProf = [[0.0, 0.3], [0.31, 0.3], [0.285, 0.55], [0.245, 0.9], [0.225, 1.12], [0.235, 1.3], [0.235, 1.4], [0.2, 1.47], [0.1, 1.53], [0.065, 1.57], [0.0, 1.57]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const coatGeo = new THREE.LatheGeometry(coatProf, 28);
  coatGeo.scale(1, 1, 0.72);
  const coat = new THREE.Mesh(coatGeo, coatMat);
  root.add(coat);
  // 깃
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.12, 16, 1, true), coatMat);
  collar.position.y = 1.56;
  root.add(collar);
  // 다리, 신발
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.34, 10), darkMat);
    leg.position.set(s * 0.1, 0.19, 0);
    root.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.25), darkMat);
    shoe.position.set(s * 0.1, 0.03, -0.04);
    root.add(shoe);
  }
  // 왼팔: 몸 옆으로 내림
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.62, 10), coatMat);
  armL.position.set(-0.25, 1.12, 0.02); armL.rotation.z = 0.08;
  root.add(armL);
  // 오른팔: 우산대를 잡고 위로
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.46, 10), coatMat);
  armR.position.set(0.2, 1.3, -0.12); armR.rotation.set(-0.9, 0, -0.25);
  root.add(armR);
  // 머리 (고개 회전용 피벗)
  const neck = new THREE.Group();
  neck.position.set(0, 1.58, 0);
  root.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), skinMat);
  head.scale.set(0.95, 1.12, 1.0);
  head.position.y = 0.11;
  neck.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.106, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hair.position.y = 0.13; hair.rotation.x = 0.35;
  neck.add(hair);

  // 투명 우산 + LED 우산대
  const umb = new THREE.Group();
  umb.position.set(0.12, 0, -0.18);
  root.add(umb);
  const shaftMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3affe0).multiplyScalar(3.5) });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.0, 6), shaftMat);
  shaft.position.y = 1.62;
  umb.add(shaft);
  const canopyProf = [];
  for (let i = 0; i <= 12; i++) {
    const a = i / 12;
    canopyProf.push(new THREE.Vector2(Math.sin(a * Math.PI * 0.5) * 0.62, 2.15 - (1 - Math.cos(a * Math.PI * 0.5)) * 0.32));
  }
  const canopy = new THREE.Mesh(
    new THREE.LatheGeometry(canopyProf, 32),
    new THREE.MeshStandardMaterial({ color: 0x9fb4c8, roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }),
  );
  umb.add(canopy);
  const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3affe0).multiplyScalar(1.6) });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.006, 6, 64), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.83;
  umb.add(rim);
  // 살 8개
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.68, 3), darkMat);
    rib.position.set(Math.cos(a) * 0.31, 2.03, Math.sin(a) * 0.31);
    rib.lookAt(new THREE.Vector3(Math.cos(a) * 0.62, 1.83, Math.sin(a) * 0.62).add(new THREE.Vector3(0, 0, 0)));
    rib.rotateX(Math.PI / 2);
    umb.add(rib);
  }
  const glow = new THREE.PointLight(0x3affe0, 1.6, 3.5, 2);
  glow.position.set(0, 1.75, 0);
  umb.add(glow);

  root.traverse((o) => { if (o.isMesh && o !== canopy) o.castShadow = true; o.receiveShadow = true; });

  return {
    root,
    glow,
    update(t) {
      // 비행차가 머리 위를 지날 때 고개를 든다 (t 8.6~12.5)
      const look = smooth(8.4, 9.6, t) * (1 - smooth(11.6, 13.2, t));
      neck.rotation.x = -0.12 + look * 0.75; // 인물은 -z를 바라봄: +x 회전 = 고개 들기
      neck.rotation.y = look * 0.12;
      root.rotation.z = Math.sin(t * 0.6283 * 2) * 0.006;
      umb.rotation.z = Math.sin(t * 0.6283 * 3 + 1) * 0.02 - 0.05;
      umb.rotation.x = 0.06 + look * 0.1;
    },
  };
}
