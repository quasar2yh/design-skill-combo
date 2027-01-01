// 움직이지 않는 물체의 그림자는 시작할 때 한 번만 굽는다: 햇빛·빛기둥(직교 깊이), 횃불(팔면체 거리 아틀라스).
import {
  AlwaysDepth,
  CubeCamera,
  DepthTexture,
  DoubleSide,
  FloatType,
  HalfFloatType,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  NearestFilter,
  OrthographicCamera,
  RedFormat,
  ShaderMaterial,
  UnsignedByteType,
  Vector3,
  WebGLCubeRenderTarget,
  WebGLRenderTarget,
} from 'three';
import { pass, passCamera, passMesh, passScene } from './gl.js';
import { L } from './layout.js';
import { NT, U } from './shading.js';

export const SHADOW_LAYER = 3;

const VS = (main) => `varying vec3 vP; void main(){ mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = M*instanceMatrix;
#endif
  vec4 w = M*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; ${main}}`;
const depthMat = new ShaderMaterial({
  name: 'shadowDepth',
  vertexShader: VS(''),
  fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }',
  side: DoubleSide,
});
const distMat = new ShaderMaterial({
  name: 'shadowDist',
  uniforms: { uL: { value: new Vector3() } },
  vertexShader: VS(''),
  fragmentShader: `uniform vec3 uL; varying vec3 vP; void main(){ gl_FragColor = vec4(length(vP-uL)/${L.torchFar.toFixed(1)}); }`,
  side: DoubleSide,
});

const shadowTarget = (w, h) => {
  const t = new WebGLRenderTarget(w, h, { type: UnsignedByteType, format: RedFormat, minFilter: NearestFilter, magFilter: NearestFilter });
  t.depthTexture = new DepthTexture(w, h, FloatType);
  t.depthTexture.compareFunction = LessEqualCompare;
  t.depthTexture.minFilter = t.depthTexture.magFilter = LinearFilter;
  return t;
};

export function orthoShadow(renderer, scene, { dir, center, w, h, near = 1, far = 60, dist = 30, size }) {
  const cam = new OrthographicCamera(-w, w, h, -h, near, far);
  cam.layers.set(SHADOW_LAYER);
  cam.position.copy(center).addScaledVector(dir, dist);
  cam.up.set(0, 0, -1);
  cam.lookAt(center);
  cam.updateMatrixWorld();
  const t = shadowTarget(size, Math.round((size * h) / w)),
    old = scene.overrideMaterial;
  scene.overrideMaterial = depthMat;
  renderer.setRenderTarget(t);
  renderer.clear();
  renderer.render(scene, cam);
  scene.overrideMaterial = old;
  return { map: t.depthTexture, matrix: new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse) };
}

export function torchShadows(renderer, scene, tile = 1024, cube = 512) {
  const crt = new WebGLCubeRenderTarget(cube, {
    type: HalfFloatType,
    format: RedFormat,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    generateMipmaps: false,
  });
  const cc = new CubeCamera(0.03, 40, crt);
  cc.layers.set(SHADOW_LAYER);
  for (const c of cc.children) c.layers.set(SHADOW_LAYER);
  const atlas = shadowTarget(tile * 4, tile * 2);
  const conv = pass(
    `uniform samplerCube tCube; uniform float s; varying vec2 vUv; void main(){ vec2 f = vUv*2.-1.; vec3 a = vec3(f, 1.-abs(f.x)-abs(f.y)); if(a.z<0.) a.xy = (1.-abs(a.yx))*vec2(a.x>=0.?1.:-1., a.y>=0.?1.:-1.);
    a = normalize(a); vec3 d = vec3(-s*a.z, a.y, a.x); gl_FragDepth = min(textureLod(tCube, d, 0.).x, 1.); gl_FragColor = vec4(1.); }`,
    { tCube: { value: crt.texture }, s: { value: 1 } },
    { depthTest: true, depthWrite: true, depthFunc: AlwaysDepth },
  );
  const old = scene.overrideMaterial,
    auto = renderer.autoClear;
  for (let i = 0; i < NT; i++) {
    const p = U.uTorchP.value[i];
    cc.position.set(p.x, p.y, p.z);
    distMat.uniforms.uL.value.set(p.x, p.y, p.z);
    cc.updateMatrixWorld();
    scene.overrideMaterial = distMat;
    renderer.autoClear = true;
    cc.update(renderer, scene);
    scene.overrideMaterial = old;
    conv.uniforms.s.value = p.w;
    passMesh.material = conv;
    atlas.viewport.set((i & 3) * tile, (i >> 2) * tile, tile, tile);
    atlas.scissor.copy(atlas.viewport);
    atlas.scissorTest = true;
    renderer.autoClear = false;
    renderer.setRenderTarget(atlas);
    renderer.render(passScene, passCamera);
  }
  renderer.autoClear = auto;
  renderer.setRenderTarget(null);
  crt.dispose();
  conv.dispose();
  return atlas.depthTexture;
}
