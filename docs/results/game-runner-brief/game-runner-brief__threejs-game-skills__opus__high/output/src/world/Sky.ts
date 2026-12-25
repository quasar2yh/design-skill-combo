import * as THREE from 'three';

export const MOON_DIR = new THREE.Vector3(-0.34, 0.36, -1).normalize();

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`;

const fragment = /* glsl */ `
  uniform float uDawn;
  uniform float uTime;
  uniform vec3 uMoonDir;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 d = normalize(vDir);
    float h = clamp(d.y, -0.2, 1.0);

    // Night gradient → dawn gradient
    vec3 nightTop = vec3(0.010, 0.018, 0.060);
    vec3 nightMid = vec3(0.030, 0.055, 0.150);
    vec3 nightHor = vec3(0.090, 0.110, 0.240);
    vec3 dawnTop = vec3(0.060, 0.090, 0.220);
    vec3 dawnMid = vec3(0.330, 0.250, 0.420);
    vec3 dawnHor = vec3(1.050, 0.520, 0.300);

    vec3 top = mix(nightTop, dawnTop, uDawn);
    vec3 mid = mix(nightMid, dawnMid, uDawn);
    vec3 hor = mix(nightHor, dawnHor, uDawn);

    vec3 col = mix(hor, mid, smoothstep(0.0, 0.22, h));
    col = mix(col, top, smoothstep(0.22, 0.85, h));

    // Stars (fade at dawn)
    vec3 cell = floor(d * 260.0);
    float s = hash(cell);
    float star = step(0.9965, s) * smoothstep(0.02, 0.25, h);
    float twinkle = 0.6 + 0.4 * sin(uTime * (1.5 + s * 4.0) + s * 60.0);
    col += vec3(0.85, 0.9, 1.0) * star * twinkle * (1.0 - uDawn) * 1.6;

    // Moon disc + halo
    float md = dot(d, normalize(uMoonDir));
    float disc = smoothstep(0.99935, 0.99965, md);
    float crater = 0.88 + 0.12 * hash(floor(d * 900.0));
    float halo = pow(max(md, 0.0), 260.0) * 0.45 + pow(max(md, 0.0), 22.0) * 0.12;
    float moonVis = 1.0 - uDawn * 0.7;
    col += vec3(0.80, 0.86, 1.0) * halo * moonVis;
    col = mix(col, vec3(1.7, 1.75, 1.9) * crater, disc * moonVis);

    // Dawn sun glow from behind the runner (+z horizon is behind the camera, so put it ahead-right)
    vec3 sunDir = normalize(vec3(0.5, 0.02, -1.0));
    float sd = max(dot(d, sunDir), 0.0);
    col += vec3(1.2, 0.55, 0.25) * pow(sd, 6.0) * uDawn * 0.9;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export class Sky {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;

  constructor() {
    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uDawn: { value: 0 },
        uTime: { value: 0 },
        uMoonDir: { value: MOON_DIR.clone() },
      },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }

  update(time: number, dawn: number, camera: THREE.Camera): void {
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uDawn.value = dawn;
    this.mesh.position.copy(camera.position);
  }
}
