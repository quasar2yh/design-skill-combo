import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Optical impact pass (after OutputPass), trimmed from the vfx-kit
 * ImpactPostPass to what a cozy night runner needs: an expanding refraction
 * shockwave with a thin chromatic fringe, a radial flash and a colour wash.
 * The pass is disabled entirely while idle, so it costs nothing between hits.
 */
const ImpactShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uAspect: { value: 16 / 9 },
    uTarget: { value: new THREE.Vector2(0.5, 0.4) },
    uShock: { value: 0 },
    uShockStrength: { value: 0 },
    uChroma: { value: 0 },
    uFlash: { value: 0 },
    uFlashColor: { value: new THREE.Color('#e8f2ff') },
    uWash: { value: 0 },
    uWashColor: { value: new THREE.Color('#9fc4ff') },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uAspect;
    uniform vec2 uTarget;
    uniform float uShock;
    uniform float uShockStrength;
    uniform float uChroma;
    uniform float uFlash;
    uniform vec3 uFlashColor;
    uniform float uWash;
    uniform vec3 uWashColor;
    varying vec2 vUv;
    void main() {
      vec2 uv = vUv;
      vec2 to = uv - uTarget;
      vec2 toA = vec2(to.x * uAspect, to.y);
      float r = length(toA);
      vec2 dir = to / max(length(to), 1e-4);
      // Chromatic fringe stays local to the impact instead of smearing the whole frame.
      float ca = uChroma * exp(-r * r * 7.0);
      if (uShockStrength > 0.001 && uShock > 0.001 && uShock < 0.999) {
        float waveR = uShock * 0.95;
        float dist = r - waveR;
        float band = exp(-(dist / 0.055) * (dist / 0.055));
        float fade = (1.0 - uShock) * uShockStrength;
        uv += dir * sin(dist * 46.0) * band * 0.02 * fade;
        ca += band * fade * 0.005;
      }
      vec3 col;
      if (ca > 0.0005) {
        vec2 off = dir * ca;
        col.r = texture2D(tDiffuse, clamp(uv + off, 0.001, 0.999)).r;
        col.g = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).g;
        col.b = texture2D(tDiffuse, clamp(uv - off, 0.001, 0.999)).b;
      } else {
        col = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).rgb;
      }
      if (uWash > 0.001) {
        // Stronger at the edges: the wash frames the moment, the centre stays readable.
        float vign = smoothstep(0.2, 0.75, length(vUv - 0.5));
        col = mix(col, col * uWashColor * 1.25 + uWashColor * 0.06, clamp(uWash * (0.35 + 0.65 * vign), 0.0, 0.7));
      }
      if (uFlash > 0.001) {
        col += uFlashColor * exp(-r * r * 9.0) * uFlash * 0.55;
      }
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

interface Pulse {
  age: number;
  delay: number;
  life: number;
  strength: number;
}

export class ImpactPost {
  readonly pass: ShaderPass;
  private readonly shock: Pulse = { age: 9, delay: 0, life: 0.5, strength: 0 };
  private readonly flash: Pulse = { age: 9, delay: 0, life: 0.3, strength: 0 };
  private readonly chroma: Pulse = { age: 9, delay: 0, life: 0.18, strength: 0 };
  private readonly wash: Pulse = { age: 9, delay: 0, life: 0.8, strength: 0 };
  private readonly anchor = new THREE.Vector3();
  private readonly v = new THREE.Vector3();
  reducedMotion = false;

  constructor() {
    this.pass = new ShaderPass(ImpactShader);
    this.pass.enabled = false;
  }

  /** World-space origin of the next optical pulse (re-projected each frame). */
  setAnchor(world: THREE.Vector3): void {
    this.anchor.copy(world);
  }

  shockwave(strength: number, life = 0.5, delay = 0): void {
    Object.assign(this.shock, { age: 0, delay, life, strength });
  }

  flashOnce(strength: number, color: THREE.ColorRepresentation, life = 0.3, delay = 0): void {
    Object.assign(this.flash, { age: 0, delay, life, strength });
    (this.pass.uniforms.uFlashColor.value as THREE.Color).set(color);
  }

  chromaKick(strength: number, life = 0.18, delay = 0): void {
    Object.assign(this.chroma, { age: 0, delay, life, strength });
  }

  washOnce(strength: number, color: THREE.ColorRepresentation, life = 0.8, delay = 0): void {
    Object.assign(this.wash, { age: 0, delay, life, strength });
    (this.pass.uniforms.uWashColor.value as THREE.Color).set(color);
  }

  /** Local progress 0..1 of a pulse, or -1 when idle / still waiting. */
  private progress(p: Pulse, dt: number): number {
    p.age += dt;
    const t = p.age - p.delay;
    if (t < 0 || t >= p.life || p.strength <= 0) return -1;
    return t / p.life;
  }

  update(dt: number, camera: THREE.Camera, aspect: number): void {
    const u = this.pass.uniforms;
    const s = this.progress(this.shock, dt);
    const f = this.progress(this.flash, dt);
    const c = this.progress(this.chroma, dt);
    const w = this.progress(this.wash, dt);
    const motion = this.reducedMotion ? 0 : 1;
    u.uShock.value = s < 0 ? 0 : 1 - Math.pow(1 - s, 2.2); // fast attack, slow settle
    u.uShockStrength.value = s < 0 ? 0 : this.shock.strength * motion;
    u.uFlash.value = f < 0 ? 0 : this.flash.strength * Math.pow(1 - f, 2) * motion;
    u.uChroma.value = c < 0 ? 0 : this.chroma.strength * (1 - c) * motion;
    u.uWash.value = w < 0 ? 0 : this.wash.strength * (w < 0.12 ? w / 0.12 : Math.pow(1 - (w - 0.12) / 0.88, 1.6));
    u.uAspect.value = aspect;
    this.v.copy(this.anchor).project(camera);
    (u.uTarget.value as THREE.Vector2).set(this.v.x * 0.5 + 0.5, this.v.y * 0.5 + 0.5);
    const active = u.uShockStrength.value + u.uFlash.value + u.uChroma.value + u.uWash.value > 0.0005;
    this.pass.enabled = active;
  }

  get active(): boolean {
    return this.pass.enabled;
  }

  clear(): void {
    for (const p of [this.shock, this.flash, this.chroma, this.wash]) p.age = 99;
    this.pass.enabled = false;
  }

  dispose(): void {
    this.pass.dispose();
  }
}
