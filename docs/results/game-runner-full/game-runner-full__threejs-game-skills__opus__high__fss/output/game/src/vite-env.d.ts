/// <reference types="vite/client" />

interface ThreeGameDiagnostics {
  frame: number;
  state: string;
  elapsed: number;
  runTime: number;
  distance: number;
  speed: number;
  speedStep: number;
  score: number;
  best: number;
  lives: number;
  combo: number;
  maxCombo: number;
  fireflies: number;
  power: number;
  invulnerable: number;
  hits: number;
  nearMisses: number;
  chain: number;
  shieldPasses: number;
  newRecord: boolean;
  fov: number;
  fps: number;
  /** Average CPU ms per frame spent in update() and render() (incl. WebGL command submission). */
  cpu: { updateMs: number; renderMs: number; warmupMs: number };
  autopilot: boolean;
  fox: { lane: number; x: number; y: number; grounded: boolean; sliding: boolean; visible: boolean };
  player: { position: { x: number; y: number; z: number }; speed: number };
  pools: { obstacles: number; fireflies: number; powers: number; rows: number };
  fairness: { rows: number; violations: number; minReaction: number; firstMultiLaneTime: number };
  renderer: { calls: number; triangles: number; geometries: number; textures: number; programs: number };
  canvas: { clientWidth: number; clientHeight: number; width: number; height: number; dpr: number; msaa: number };
  audio: { running: boolean; muted: boolean };
  vfx?: { billboards: number; shards: number; post: boolean; trail: boolean };
}

interface ThreeGameTestHooks {
  seed(value: number): void | Promise<void>;
  setState(name: string): { state: string } | Promise<{ state: string }>;
  setPausedForScreenshot(paused: boolean): void | Promise<void>;
  setReducedMotion(enabled: boolean): void | Promise<void>;
  hideDebugUi(hidden: boolean): void | Promise<void>;
  /** Advance the simulation synchronously in 1/60 s steps (optionally with the autopilot). */
  fastForward(seconds: number, autopilot?: boolean): ThreeGameDiagnostics;
  /** profile: optional human-model bot ('novice' | 'average' | 'skilled'); default = perfect autopilot. */
  setAutopilot(enabled: boolean, profile?: string): void;
  setTimeScale(scale: number): void;
  /** Run the real hit path once (clears hit i-frames first, so tests can reach game over). */
  forceHit(): void;
  /** QA: fire a VFX event at the fox (collect | hit | smash | blessing | blessing-end). */
  triggerVfx(name: string, kind?: string): { billboards: number; shards: number; post: boolean; trail: boolean };
  /** Simulate one run with a human-model bot; returns death time and a hit-cause log. */
  playtest(profile: string, seed: number, maxSeconds?: number): PlaytestResult;
}

interface PlaytestResult {
  profile: string;
  seed: number;
  died: boolean;
  runTime: number;
  distance: number;
  score: number;
  fireflies: number;
  maxCombo: number;
  nearMisses: number;
  hits: Array<{ t: number; kind: string; cause: string; trace: string; speed: number; forgiven: boolean }>;
}

interface Window {
  __THREE_GAME_DIAGNOSTICS__?: ThreeGameDiagnostics;
  __THREE_GAME_TEST_HOOKS__?: ThreeGameTestHooks;
}
