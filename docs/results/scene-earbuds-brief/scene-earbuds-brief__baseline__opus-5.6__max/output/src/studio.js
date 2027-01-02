// 조명 리그, 바닥, 배경
import {
  BufferAttribute, BufferGeometry, Color, GLSL3, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh,
  PerspectiveCamera, PlaneGeometry, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget,
} from 'three';
import { LIGHTS, vertex, floorFragment, backdropVertex, backdropFragment } from './glsl.js';


export function createRig() {
  const vecs = () => Array.from({ length: LIGHTS }, () => new Vector3());
  const u = {
    uLP: { value: vecs() },
    uLU: { value: vecs() },
    uLV: { value: vecs() },
    uLA: { value: vecs() },
    uLB: { value: vecs() },
    uLN: { value: vecs() },
    uLC: { value: Array.from({ length: LIGHTS }, () => new Vector4()) },
    uDome: { value: new Color(0, 0, 0) },
    uTime: { value: 0 },
    uReflect: { value: 0 },
    uPixel: { value: 0.0004 },
    uPearl: { value: 1 },
    uPearlSat: { value: 2.0 },
    uGround: { value: new Vector4(2.7, 0.3, 30, 1) },
    uGroundLit: { value: new Vector4(1, 90, 330, 1) },
    uReveal: { value: 1 },
    uRevealR: { value: 1e4 },
    uMirrorMix: { value: 1 },
    uPool: { value: new Vector4(0.5, 0.5, 0.5, 0) },
    uPoolColor: { value: new Color(0.72, 0.86, 1) },
  };
  const x = new Vector3();
  const y = new Vector3();
  const z = new Vector3();
  const c = new Color();
  return {
    uniforms: u,
    clear() {
      for (const v of u.uLC.value) v.set(0, 0, 0, 0);
      u.uDome.value.setRGB(0, 0, 0);
    },
    /**
     * 소프트박스 한 대를 놓는다.
     * @param {number} i 번호
     * @param {{at:number[], aim?:number[], up?:number[], w:number, h:number, roll?:number, power:number, tint?:number[], soft?:number}} o
     */
    light(i, { at, aim = [0, 0, 0], up = [0, 1, 0], w, h, roll = 0, power, tint = [1, 0.985, 0.96], soft = 0.06 }) {
      u.uLP.value[i].set(...at);
      z.set(...aim).sub(u.uLP.value[i]).normalize();
      x.crossVectors(z, y.set(...up)).normalize();
      y.crossVectors(x, z).normalize();
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      u.uLU.value[i].copy(x).multiplyScalar(cr).addScaledVector(y, sr).multiplyScalar(w * 0.5);
      u.uLV.value[i].copy(y).multiplyScalar(cr).addScaledVector(x, -sr).multiplyScalar(h * 0.5);
      u.uLA.value[i].copy(u.uLU.value[i]).divideScalar((w * w) / 4);
      u.uLB.value[i].copy(u.uLV.value[i]).divideScalar((h * h) / 4);
      u.uLN.value[i].copy(z);
      c.setRGB(...tint);
      u.uLC.value[i].set(c.r * power, c.g * power, c.b * power, soft);
    },
  };
}

/** 결이 흐르는 옻칠 바닥과 거울상. scale = 화면에 대한 거울상의 크기 */
export function createFloor(shared, uBall, { samples = 4, scale = 0.5 } = {}) {
  const target = new WebGLRenderTarget(4, 4, {
    type: HalfFloatType, samples, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
  });
  const uniforms = {
    ...shared,
    uMirror: { value: target.texture },
    uMirrorVP: { value: new Matrix4() },
    uScreen: { value: new Vector2(1, 1) },
    uBall,
  };
  const mesh = new Mesh(
    new PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2),
    new ShaderMaterial({ glslVersion: GLSL3, vertexShader: vertex, fragmentShader: floorFragment, uniforms }),
  );
  mesh.material.defaultAttributeValues = { ao: [1], guv: [0, 0] };
  mesh.renderOrder = 5; // 제품에 가린 부분은 계산하지 않도록 나중에 그린다

  const cam = new PerspectiveCamera();
  const p = new Vector3();
  const q = new Vector3();
  const up = new Vector3();
  return {
    mesh,
    uniforms,
    setSize(w, h) {
      uniforms.uScreen.value.set(w, h);
      target.setSize(Math.max(2, Math.round(w * scale)), Math.max(2, Math.round(h * scale)));
    },
    /** 바닥 아래쪽에서 올려다본 모습을 미리 그려 둔다 */
    renderMirror(renderer, scene, camera) {
      if (!mesh.visible || shared.uMirrorMix.value <= 0) return;
      camera.updateMatrixWorld();
      p.setFromMatrixPosition(camera.matrixWorld);
      q.set(0, 0, -1).transformDirection(camera.matrixWorld).add(p);
      up.set(0, 1, 0).transformDirection(camera.matrixWorld);
      p.y *= -1;
      q.y *= -1;
      up.y *= -1;
      cam.position.copy(p);
      cam.up.copy(up);
      cam.lookAt(q);
      cam.near = camera.near;
      cam.far = camera.far;
      cam.projectionMatrix.copy(camera.projectionMatrix);
      cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      cam.updateMatrixWorld();
      uniforms.uMirrorVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      mesh.visible = false;
      shared.uReflect.value = 1;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, cam);
      shared.uReflect.value = 0;
      mesh.visible = true;
    },
  };
}

/** 스튜디오 뒷벽 */
export function createBackdrop(shared) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new Mesh(
    g,
    new ShaderMaterial({
      glslVersion: GLSL3, vertexShader: backdropVertex, fragmentShader: backdropFragment, uniforms: shared, depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  return { mesh };
}
