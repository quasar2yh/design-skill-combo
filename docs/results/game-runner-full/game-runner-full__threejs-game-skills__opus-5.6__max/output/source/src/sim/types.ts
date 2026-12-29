export type ObstacleKind = 'log' | 'branch' | 'rock';
export type Cell = 'free' | ObstacleKind;
export type Intent = 'left' | 'right' | 'jump' | 'slide';

export interface Obstacle {
  id: number;
  row: number;
  kind: ObstacleKind;
  /** 가장 왼쪽 차선(0~2) */
  lane: number;
  span: 1 | 2 | 3;
  x: number;
  /** 출발점에서의 거리(m) */
  z: number;
  halfWidth: number;
  halfDepth: number;
  yMin: number;
  yMax: number;
  /** 모양 변주용 0~1 난수 */
  look: number;
  /** 이미 부딪혔거나 무적으로 통과해 더는 판정하지 않는다 */
  resolved: boolean;
  /** 부서져 사라지는 중이면 부서진 시각, 아니면 -1 */
  brokenAt: number;
}

export interface Row {
  index: number;
  z: number;
  halfDepth: number;
  cells: [Cell, Cell, Cell];
  /** 도착 예정 시각(초)과 그때의 속도(m/s) */
  time: number;
  speed: number;
  /** 이 줄을 화면에 내보낸 시각(초) */
  spawnedAt: number;
  /** 앞줄을 완전히 벗어난 뒤 이 줄에 닿기까지 비어 있는 시간(초) */
  reaction: number;
  obstacles: Obstacle[];
}

export interface Firefly {
  id: number;
  x: number;
  y: number;
  z: number;
  taken: boolean;
}

export interface MoonCharm {
  id: number;
  x: number;
  y: number;
  z: number;
  time: number;
  taken: boolean;
}

export type SimEvent =
  | { type: 'laneChange'; dir: -1 | 1 }
  | { type: 'jump' }
  | { type: 'land'; impact: number; fast: boolean }
  | { type: 'slideStart' }
  | { type: 'slideEnd' }
  | { type: 'pickup'; streak: number; multiplier: number; points: number; x: number; y: number; z: number }
  | { type: 'comboEnd'; streak: number }
  | { type: 'hit'; lives: number; obstacle: Obstacle }
  | { type: 'smash'; obstacle: Obstacle }
  | { type: 'moonStart' }
  | { type: 'moonWarn' }
  | { type: 'moonEnd' }
  | { type: 'speedUp'; step: number; speed: number }
  | { type: 'gameOver' };
