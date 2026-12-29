// 기획 수치 모음.
// 이 파일의 숫자만 고치고 새로고침하면 바로 게임에 반영됩니다.
// 단위: 거리 m, 시간 초, 속도 m/s, 각도 도(°). [사양]은 기획서 값, [조정]은 손맛 때문에 바꾸거나 새로 정한 값입니다.

export const CONFIG = {
  player: {
    hp: 5, //                [사양]
    speed: 7, //             [사양]
    accelTime: 0.08, //      [사양] 최고 속도까지 걸리는 시간
    invuln: 1.0, //          [사양] 피격 후 무적
    radius: 0.45, //         벽·상자와 부딪히는 반지름
    hitRadius: 0.36, //      [조정] 탄 판정은 눈에 보이는 몸집보다 조금 작게
    start: { x: 0, z: 7.2 },
    hitPushRadius: 3.4, //   [조정] 맞은 순간 주변 드론을 밀어내는 반경(연속 피격 방지)
    hitPushSpeed: 11,
  },

  weapon: {
    fireRate: 8, //          [사양] 초당 발사 수
    bulletSpeed: 30, //      [사양]
    spread: 2, //            [사양] ±2°
    damage: 1,
    life: 1.05,
    bulletRadius: 0.16,
    muzzleForward: 1.02, //  총구 위치(로봇 기준 앞 · 오른쪽 · 높이)
    muzzleSide: 0.33,
    muzzleHeight: 0.9, //    탄 · 조준 평면 · 드론 중심이 모두 이 높이라서 보이는 대로 맞습니다
    splitAngle: 3, //        [조정] '탄 2갈래'의 벌어짐(±)
  },

  dash: {
    distance: 6, //          [사양]
    duration: 0.15, //       [사양] 이 동안 무적
    cooldown: 2, //          [사양]
    minCooldown: 0.5,
  },

  arena: {
    half: 20, //             [사양] 40×40 m. 갑판 도색이 이 크기에 맞춰져 있어, 바꾸려면 view/deck.js도 함께 고쳐야 합니다
    reactorRadius: 2.55, //  반응로 모델 크기에 맞춘 충돌 반지름
    // 화물 상자 8개 [사양 6–8]. kind: long 4.6×2.2, cube 2.3×2.3
    crates: [
      { x: -11.2, z: -7.6, yaw: 9, kind: 'long', tone: 0, tag: '냉각재' },
      { x: -5.9, z: -12.6, yaw: -13, kind: 'cube', tone: 1, tag: '공구' },
      { x: 8.4, z: -7.2, yaw: 21, kind: 'cube', tone: 2, tag: '부품' },
      { x: 13.6, z: -12.0, yaw: 84, kind: 'long', tone: 1, tag: '배터리' },
      { x: 10.9, z: 8.3, yaw: -7, kind: 'long', tone: 3, tag: '산소통' },
      { x: 5.4, z: 13.6, yaw: 12, kind: 'cube', tone: 0, tag: '전선' },
      { x: -7.9, z: 6.6, yaw: -19, kind: 'cube', tone: 3, tag: '필터' },
      { x: -13.7, z: 12.0, yaw: 97, kind: 'long', tone: 2, tag: '외장판' },
    ],
    crateSize: { long: { w: 4.6, d: 2.2, h: 1.7 }, cube: { w: 2.3, d: 2.3, h: 1.62 } },
    // 붉은 비상등 기둥(회전등). 상자 옆에 붙어 있어 이동을 막지 않습니다. 옮겨도 되지만 수는 4개로 고정입니다.
    beacons: [
      { x: -13.9, z: -6.0 },
      { x: 12.0, z: -9.0 },
      { x: 13.6, z: 9.5 },
      { x: -12.0, z: 9.2 },
    ],
    gateWidth: 8,
    spawnOut: 4.5, //        갑판 끝에서 이만큼 바깥에서 등장
  },

  camera: {
    height: 18, //           [사양]
    pitch: 55, //            [사양]
    lookAhead: 2, //         [사양]
    fov: 40, //              [조정] 기획서에 없던 값. 저격 거리 12 m가 화면 안에 들어오는 최소 화각
    follow: 7.5, //          클수록 바짝 따라옵니다
    lookFollow: 4.5,
  },

  // radius는 충돌·피격 판정 크기입니다. 모델 크기는 바뀌지 않습니다.
  enemies: {
    charger: { hp: 2, speed: 5, radius: 0.5, damage: 1, score: 100, turn: 7 }, //      [사양]
    mini: { hp: 1, speed: 5.6, radius: 0.34, damage: 1, score: 50, turn: 8 }, //       [조정] 사양에 없던 '작은 돌진 드론' 수치
    sniper: {
      hp: 3, //              [사양]
      speed: 3, //           [사양]
      radius: 0.52,
      damage: 1,
      score: 200,
      turn: 5,
      range: 12, //          [사양] 유지 거리
      telegraph: 1.2, //     [사양] 붉은 조준선 예고
      lockTime: 0.3, //      [조정] 예고의 마지막 0.3초는 조준선이 고정되어 피할 틈이 생김
      lead: 1, //            [조정] 진행 방향을 앞질러 겨냥하는 정도. 1이면 그대로 달릴 때 맞고, 0이면 지금 위치를 겨냥
      reload: [1.7, 2.6],
      bulletSpeed: 25,
      bulletRadius: 0.17,
      maxAiming: 3, //       [조정] 동시에 조준하는 저격 드론 수 제한
    },
    splitter: { hp: 4, speed: 4, radius: 0.74, damage: 1, score: 150, turn: 4.5 }, // [사양]
    splitGrace: 0.45, //     [조정] 갈라진 직후에는 부딪혀도 피해 없음
    knockback: 3.4,
    poolSize: 96,
  },

  boss: {
    hp: 120, //              [사양]
    speed: 2, //             [사양]
    radius: 1.95,
    damage: 1,
    score: 5000,
    phaseAt: 0.5, //         [사양] 체력 50% 아래에서 빨라짐
    armor: 0.1, //           [조정] 패턴 중에는 장갑이 닫혀 피해가 10%만 들어감. 빈틈에는 100%
    keepDistance: 6.5,
    // 순서대로 번갈아 사용 [사양]. 2단계는 소환부터 시작해 짧은 판에서도 세 패턴을 모두 보게 합니다.
    order: [['barrage', 'charge', 'summon'], ['summon', 'barrage', 'charge']],
    // 아래 값은 모두 [1단계, 2단계]
    openTime: [2.0, 1.5], //     패턴 사이 빈틈
    openCap: [18, 16], //        [조정] 빈틈 한 번에 이만큼 맞으면 장갑을 일찍 닫음(강화가 겹쳐도 보스전이 금방 끝나지 않게)
    crashOpen: 0.8, //           돌진하다 상자·반응로에 부딪히면 빈틈이 이만큼 길어짐
    barrage: { tell: [0.95, 0.7], rings: [4, 6], count: [18, 22], gap: [0.5, 0.36], speed: [6.6, 7.6] },
    charge: { tell: [1.05, 0.72], repeat: [1, 2], lock: 0.3, speed: 19, maxDistance: 15 },
    summon: { tell: [0.85, 0.65], count: [3, 5], guard: [1.2, 0.9] },
    bulletRadius: 0.2,
  },

  // 웨이브 구성(총 수는 [사양], 나오는 순서와 시각은 [조정]).
  // t는 웨이브 시작 후 등장 시각, gates는 그 편대가 나뉘어 나오는 문의 수입니다(2 이상이면 협공).
  // 화면의 적을 거의 정리하면 다음 편대가 앞당겨집니다.
  // 각 웨이브는 마지막 편대가 가장 큽니다. 한꺼번에 몰리는 적이 6 → 7 → 9 → 14 → 18기쯤으로 늘어납니다.
  waves: [
    [
      { t: 0.0, charger: 2 },
      { t: 2.6, charger: 3 },
      { t: 5.6, charger: 3, gates: 2 },
    ],
    [
      { t: 0.0, charger: 4, gates: 2 },
      { t: 3.0, charger: 2, sniper: 1 },
      { t: 7.0, charger: 4, sniper: 1, gates: 2 },
    ],
    [
      { t: 0.0, splitter: 2, gates: 2 },
      { t: 2.2, charger: 3, gates: 2 },
      { t: 7.0, charger: 5, splitter: 2, gates: 3 },
    ],
    [
      { t: 0.0, charger: 4, sniper: 1, gates: 2 },
      { t: 3.4, splitter: 2, gates: 2 },
      { t: 7.5, charger: 6, sniper: 3, splitter: 2, gates: 3 },
    ],
    [
      { t: 0.0, charger: 4, sniper: 2, gates: 2 },
      { t: 3.8, splitter: 2, gates: 2 },
      { t: 9.0, charger: 8, sniper: 4, splitter: 4, gates: 4 },
    ],
  ],

  flow: {
    firstDelay: 1.4, //      시작 후 첫 편대까지
    waveDelay: 0.9, //       강화 선택 후 다음 편대까지
    rest: 5, //              [사양] 웨이브 사이 휴식
    clearBonus: 500, //      웨이브 정리 점수 × 웨이브 번호
    hpBonus: 500, //         승리 시 남은 체력 1칸당 점수
    resultDelayWin: 2.6,
    resultDelayLose: 1.7,
  },

  upgrades: {
    fireRate: 0.2, //        [사양] +20%
    speed: 0.1, //           [사양] +10%
    pierce: 1, //            [사양]
    heal: 2, //              [사양]
    dash: 0.5, //            [사양] -0.5초
  },

  feel: {
    flash: 0.06, //          [사양] 명중 시 하얗게 60ms
    hitstop: 0.04, //        [사양] 처치 시 40ms
    hitstopGap: 0.1, //      [조정] 연쇄 처치 때 멈칫거림이 쌓이지 않게 하는 최소 간격
    bossSlow: 0.3, //        [사양] 보스 처치 슬로모션 0.3초
    bossSlowScale: 0.18,
    // 화면 흔들림 폭(m). 화면에서는 1080p 기준 1 m가 약 67픽셀
    shakeHit: 0.42, //       [사양] 피격은 강하게
    shakeKill: 0.045, //     [사양] 처치는 아주 약하게(약 3픽셀)
    shakeBoss: 0.75,
  },

  pools: { bullets: 640 },
};
