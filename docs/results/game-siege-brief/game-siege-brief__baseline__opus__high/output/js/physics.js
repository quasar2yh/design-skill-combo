// 물리 세계 생성과 바디 팩토리 (cannon-es 모듈을 인자로 받아 Node 테스트에서도 재사용)

export const PHYS = {
  dt: 1 / 60,
  gravity: -9.82,
  stoneRadius: 0.5,
  stoneMass: 60,
  density: { stone: 9, wood: 3.5 },
  flagMass: 3,
  windAccel: 0.38, // 바람 1 m/s 당 돌에 가해지는 가속도(m/s²)
  minSpeed: 12,
  maxSpeed: 32,
  launchOffset: [0, 3.1, -0.9], // 투석기 기준 발사 지점
};

export function createWorld(CANNON) {
  const world = new CANNON.World();
  world.gravity.set(0, PHYS.gravity, 0);
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = true;
  world.solver.iterations = 20;
  world.solver.tolerance = 1e-4;

  const mats = {
    ground: new CANNON.Material('ground'),
    block: new CANNON.Material('block'),
    stone: new CANNON.Material('stone'),
  };
  world.addContactMaterial(new CANNON.ContactMaterial(mats.ground, mats.block, { friction: 0.7, restitution: 0.02 }));
  world.addContactMaterial(new CANNON.ContactMaterial(mats.block, mats.block, { friction: 0.6, restitution: 0.02 }));
  world.addContactMaterial(new CANNON.ContactMaterial(mats.stone, mats.block, { friction: 0.4, restitution: 0.15 }));
  world.addContactMaterial(new CANNON.ContactMaterial(mats.stone, mats.ground, { friction: 0.8, restitution: 0.12 }));
  world.defaultContactMaterial.friction = 0.5;
  world.defaultContactMaterial.restitution = 0.05;

  const groundBody = new CANNON.Body({ type: CANNON.Body.STATIC, material: mats.ground });
  groundBody.addShape(new CANNON.Plane());
  groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  groundBody.isGround = true;
  world.addBody(groundBody);

  return { world, mats, groundBody };
}

function sleepy(body) {
  body.allowSleep = true;
  body.sleepSpeedLimit = 0.12;
  body.sleepTimeLimit = 0.6;
  body.linearDamping = 0.04;
  body.angularDamping = 0.12;
}

export function makeStaticBody(CANNON, spec, mats) {
  const [sx, sy, sz] = spec.size;
  const b = new CANNON.Body({ type: CANNON.Body.STATIC, material: mats.ground });
  b.addShape(new CANNON.Box(new CANNON.Vec3(sx / 2, sy / 2, sz / 2)));
  b.position.set(...spec.pos);
  b.isGround = true;
  return b;
}

export function makeBlockBody(CANNON, spec, mats) {
  const [sx, sy, sz] = spec.size;
  const mass = sx * sy * sz * PHYS.density[spec.type];
  const b = new CANNON.Body({ mass, material: mats.block });
  b.addShape(new CANNON.Box(new CANNON.Vec3(sx / 2, sy / 2, sz / 2)));
  b.position.set(...spec.pos);
  if (spec.rotY) b.quaternion.setFromEuler(0, spec.rotY, 0);
  sleepy(b);
  b.isBlock = true;
  return b;
}

// 깃대: 받침판 + 기둥 (원점 = 받침 바닥에서 0.5m 위, 무게중심 근사)
export const FLAG_DIM = { plate: [0.8, 0.14, 0.8], pole: [0.14, 2.6, 0.14], origin: 0.5 };
export function makeFlagBody(CANNON, pos, mats) {
  const b = new CANNON.Body({ mass: PHYS.flagMass, material: mats.block });
  const [px, py, pz] = FLAG_DIM.plate;
  const [qx, qy, qz] = FLAG_DIM.pole;
  const o = FLAG_DIM.origin;
  b.addShape(new CANNON.Box(new CANNON.Vec3(px / 2, py / 2, pz / 2)), new CANNON.Vec3(0, -o + py / 2, 0));
  b.addShape(new CANNON.Box(new CANNON.Vec3(qx / 2, qy / 2, qz / 2)), new CANNON.Vec3(0, -o + py + qy / 2, 0));
  // 깃발 천에도 충돌판을 둬서 돌이 깃발을 직접 맞힐 수 있게 함
  b.addShape(new CANNON.Box(new CANNON.Vec3(0.6, 0.4, 0.03)), new CANNON.Vec3(0.67, -o + py + qy - 0.45, 0));
  b.position.set(pos[0], pos[1] + o + 0.005, pos[2]);
  sleepy(b);
  b.isFlag = true;
  return b;
}

export function makeStoneBody(CANNON, mats) {
  const b = new CANNON.Body({ mass: PHYS.stoneMass, material: mats.stone });
  b.addShape(new CANNON.Sphere(PHYS.stoneRadius));
  b.linearDamping = 0.01;
  b.angularDamping = 0.4;
  b.allowSleep = true;
  b.sleepSpeedLimit = 0.3;
  b.sleepTimeLimit = 0.5;
  b.isStone = true;
  return b;
}

// 조준값으로부터 발사 원점/속도 계산
export function launchParams(yaw, pitch, power) {
  const [ox, oy, oz] = PHYS.launchOffset;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  // Y축 회전: (x,z) -> (x c + z s, -x s + z c)
  const origin = [ox * c + oz * s, oy, -ox * s + oz * c];
  const speed = PHYS.minSpeed + power * (PHYS.maxSpeed - PHYS.minSpeed);
  const cp = Math.cos(pitch);
  const vel = [-s * cp * speed, Math.sin(pitch) * speed, -c * cp * speed];
  return { origin, vel, speed };
}

// 근처의 잠든 블록 깨우기 (공중에 떠 있는 블록 방지)
export function wakeNear(bodies, p, radius) {
  const r2 = radius * radius;
  for (const b of bodies) {
    if (b.sleepState === 2) {
      const dx = b.position.x - p.x, dy = b.position.y - p.y, dz = b.position.z - p.z;
      if (dx * dx + dy * dy + dz * dz < r2) b.wakeUp();
    }
  }
}

// 움직이는 블록 주변으로 깨움을 전파
export function propagateWake(bodies) {
  for (const a of bodies) {
    if (a.sleepState !== 0) continue;
    const v = a.velocity, w = a.angularVelocity;
    if (v.x * v.x + v.y * v.y + v.z * v.z + w.x * w.x + w.y * w.y + w.z * w.z < 0.5) continue;
    wakeNear(bodies, a.position, 3.2);
  }
}
