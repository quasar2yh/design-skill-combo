import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

/**
 * WebGL renderer + HDR bloom chain. Bloom uses a high luminance threshold so
 * only HDR emitters (fireflies, fox tail, moon, power-up, mushrooms) glow.
 */
/**
 * Pixel budget for the HDR chain (MSAA HalfFloat scene target + bloom mips).
 * Measured on an Intel iGPU at 1440×900: DPR 2 (5.2 MP, 4× MSAA) ran at 36 fps,
 * DPR 1.5 (2.9 MP) with 2× MSAA held 60 fps with no frame over 20 ms. The budget
 * only ever lowers DPR towards 1, never below it.
 */
const MAX_BUFFER_PIXELS = 1440 * 900 * 1.5 * 1.5;
/** Above this many pixels the density itself anti-aliases; 2× MSAA is enough. */
const MSAA4_MAX_PIXELS = 1.6e6;

export class RenderPipeline {
  readonly renderer: THREE.WebGLRenderer;
  readonly composer: EffectComposer;
  readonly bloom: UnrealBloomPass;
  private width = 0;
  private height = 0;
  private dpr = 0;

  constructor(
    canvas: HTMLCanvasElement,
    scene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera,
    private readonly maxDpr = 2,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.info.autoReset = false;

    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.addPass(new RenderPass(scene, camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.62, 0.55, 0.92);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.resize();
  }

  /** Returns true when the drawing buffer changed size. */
  resize(): boolean {
    const canvas = this.renderer.domElement;
    const width = Math.max(1, Math.floor(canvas.clientWidth || window.innerWidth));
    const height = Math.max(1, Math.floor(canvas.clientHeight || window.innerHeight));
    const budgetDpr = Math.max(1, Math.sqrt(MAX_BUFFER_PIXELS / (width * height)));
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr, budgetDpr);
    if (width === this.width && height === this.height && dpr === this.dpr) return false;
    const samples = width * height * dpr * dpr > MSAA4_MAX_PIXELS ? 2 : 4;
    for (const target of [this.composer.renderTarget1, this.composer.renderTarget2]) {
      if (target.samples !== samples) {
        target.samples = samples;
        target.dispose(); // re-created at the new sample count on the next render
      }
    }
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    return true;
  }

  get bufferHeight(): number {
    return this.height * this.dpr;
  }

  get msaaSamples(): number {
    return this.composer.renderTarget1.samples;
  }

  get pixelRatio(): number {
    return this.dpr;
  }

  render(): void {
    // Count every pass of the frame (scene + bloom + output), not just the last.
    this.renderer.info.reset();
    this.composer.render();
  }

  dispose(): void {
    this.composer.dispose();
    this.renderer.dispose();
  }
}
