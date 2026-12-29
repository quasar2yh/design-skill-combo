/**
 * 색 역할. 화면(UI)과 세계가 같은 값을 쓴다.
 * 시안 = 나, 주황 = 맞으면 아픈 탄, 빨강 = 적과 위험 예고, 파랑 = 반응로, 노랑 = 정비 표식
 */
export const C = {
  playerShot: '#3ee6ff',
  enemyShot: '#ff7a1a',
  danger: '#ff2f45',
  reactor: '#2f6dff',
  hazard: '#f2bd2c',

  // 로봇
  shell: '#e3e8ee',
  shellShade: '#aeb8c3',
  steel: '#8b95a1',
  frame: '#2c3138',
  rubber: '#1a1d21',

  // 드론
  rusher: '#b9303d',
  rusherDark: '#6e1c27',
  sniper: '#8f79b8',
  sniperDark: '#4d4168',
  splitter: '#9aa15a',
  splitterDark: '#555a30',
  droneFrame: '#363b45',
  droneTrim: '#a3adba',

  // 보스
  bossPlate: '#aab2bd',
  bossDark: '#3a3f49',
  bossRed: '#a8243a',
} as const;
