// 전체 화면 패스 도우미
import { BufferAttribute, BufferGeometry, Mesh, NoBlending, OrthographicCamera, Scene, ShaderMaterial } from 'three';

const tri = new BufferGeometry();
tri.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
tri.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
const scene = new Scene();
const mesh = new Mesh(tri);
mesh.frustumCulled = false;
scene.add(mesh);
scene.matrixWorldAutoUpdate = false;

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

export function pass(fragmentShader, uniforms = {}, opt = {}) {
  return new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
    ...opt,
  });
}
export function draw(renderer, target, material) {
  mesh.material = material;
  renderer.setRenderTarget(target);
  renderer.render(scene, cam);
}
/** 여러 재질을 한꺼번에(가능하면 병렬로) 컴파일해 둔다 */
export function precompile(renderer, materials, target = null) {
  const s = new Scene();
  for (const m of materials) {
    const o = new Mesh(tri, m);
    o.frustumCulled = false;
    s.add(o);
  }
  renderer.setRenderTarget(target);
  return compileScene(renderer, s, cam);
}
/** 병렬 컴파일을 지원하지 않는 환경에서는 그냥 차례로 컴파일한다 */
export function compileScene(renderer, s, camera) {
  if (renderer.extensions.has('KHR_parallel_shader_compile')) return renderer.compileAsync(s, camera);
  renderer.compile(s, camera);
  return Promise.resolve();
}
export const passScene = scene,
  passCamera = cam,
  passMesh = mesh;
