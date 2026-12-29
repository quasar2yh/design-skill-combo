/// <reference types="vite/client" />

interface ThreeGameDiagnostics {
  frame: number;
  elapsed: number;
  state: string;
  score: number;
  best: number;
  lives: number;
  multiplier: number;
  moonLeft: number;
  seed: number;
  complete: boolean;
  player: {
    position: { x: number; y: number; z: number };
    lane: number;
    sliding: boolean;
    speed: number;
  };
  camera: { x: number; y: number; z: number; fov: number };
  renderer: {
    calls: number;
    triangles: number;
    geometries: number;
    textures: number;
  };
  /** 기기 종류와, 느린 기기에서 화질을 몇 단계 낮췄는지 */
  quality: { kind: string; step: number; samples: number; scale: number };
  audio: { context: string; muted: boolean; mode: string; level: number };
  canvas: {
    clientWidth: number;
    clientHeight: number;
    width: number;
    height: number;
    dpr: number;
  };
  fixedStep: number;
}

interface ThreeGameTestHooks {
  seed(value: number): void;
  /** 게임이 준비되기를 기다려 장면을 다 만든 뒤 { state }를 돌려준다. 모르는 이름이면 오류를 던진다. */
  setState(name: string): Promise<{ state: string }>;
  /** 게임 진행만 멈추고 그리기는 계속한다. */
  setPausedForScreenshot(paused: boolean): void;
  setReducedMotion(enabled: boolean): void;
  hideDebugUi(hidden: boolean): void;
}

interface Window {
  __THREE_GAME_DIAGNOSTICS__?: ThreeGameDiagnostics;
  __THREE_GAME_TEST_HOOKS__?: ThreeGameTestHooks;
  __MOONLIT_FOX__?: {
    game: import('./game/Game').Game;
    /** 반응 시간(초)을 주면 봇이 키보드 이벤트로 달린다. null이면 멈춘다. */
    bot(reaction: number | null): void;
  };
}
