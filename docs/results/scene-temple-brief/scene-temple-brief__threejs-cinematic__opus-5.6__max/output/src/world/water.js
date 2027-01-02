// 수면: 평면 반사 + 잔물결. 바닥의 흡수/코스틱은 물에 잠긴 재질 쪽에서 처리한다.
import * as THREE from 'three';
import { make } from '../materials.js';
import { L } from '../layout.js';
export const REFL = { tRefl: { value: null }, uReflM: { value: new THREE.Matrix4() }, uReflOn: { value: 1 } };
const VS = 'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }';
const FS = /* glsl */`
varying vec3 vP; uniform sampler2D tRefl; uniform mat4 uReflM; uniform float uReflOn;
float hw(vec2 q){ return textureLod(tNoise,q*.19+vec2(uT*.010,uT*.008),1.5).r+.45*textureLod(tNoise,q*.55-vec2(uT*.018,-uT*.011),1.).g; }
vec2 ring(vec2 p, vec2 c, float t0, float a){ float t=uT-t0; if(t<0.) return vec2(0.); vec2 d=p-c; float r=length(d)+1e-4, w=r-t*.95; return d/r*cos(w*26.)*exp(-w*w*14.)*exp(-t*.75)*a; }
void main(){ vec3 V=uCam-vP; float D=length(V); V/=D; vec2 p=vP.xz; const float e=.035; float h=hw(p); vec2 g=(vec2(hw(p+vec2(e,0.)),hw(p+vec2(0.,e)))-h)/e*(ZONE==2?.013:.014);
#if ZONE==2
  g+=ring(p,vec2(0.,-23.4),12.76,.11)+ring(p,vec2(-2.2,-27.6),13.4,.05)+ring(p,vec2(1.9,-26.2),14.7,.045)+ring(p,vec2(-1.5,-25.4),16.1,.045)+ring(p,vec2(2.4,-28.4),17.4,.045)+ring(p,vec2(-2.9,-30.2),18.5,.04);
#else
  g+=ring(p,vec2(-1.95,8.6),.2,.05)+ring(p,vec2(2.05,6.9),1.1,.05)+ring(p,vec2(-2.1,6.1),2.,.05)+ring(p,vec2(1.95,9.4),.6,.05);
#endif
  vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec4 q=uReflM*vec4(vP,1.); vec2 uv=q.xy/q.w+N.xz*vec2(.55,.9)/(1.+.10*D); vec3 rc=uReflOn>.5?textureLod(tRefl,uv,0.).rgb:COOLC*uCoolI*.010; float F=.02+.98*pow(1.-max(dot(N,V),0.),ZONE==2?3.4:5.);
#if ZONE==2
  vec3 H=normalize(V+uBeamDir); float c=beamCookie(vP); vec3 sp=BEAMC*uBeamI*c*pow(sat(dot(N,H)),500.)*6.; float a=F+(1.-F)*.10; vec3 col=rc*F+sp+(COOLC*uCoolI*.0035+vec3(.02,.035,.03)*uOpen*.12)*(1.-F);
#else
  F=mix(F,1.,.10); if(uReflOn<.5) rc=skyRefl(reflect(-V,N)); float a=F+(1.-F)*.55; vec3 col=rc*F+vec3(.010,.014,.008)*uSkyI*(1.-F);
#endif
  vec3 fg=applyFog(col/max(a,.05),vP); gl_FragColor=vec4(min(fg,vec3(40.))*a,a); }`;
export function addWater(grp, zone) {
  const g = zone === 2 ? new THREE.CircleGeometry(8.9, 64) : new THREE.PlaneGeometry(13, 11.5); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, make({ vs: VS, fs: FS, zone, depth: false, uniforms: REFL, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation }));
  if (zone === 2) m.position.set(L.cha.x, L.water, L.cha.z); else m.position.set(0, -0.095, 8.6); m.userData.noShadow = true; m.userData.noRefl = true; m.renderOrder = 5; grp.add(m); return m;
}
// three의 Reflector와 같은 방식의 평면 반사(사선 근평면 클리핑)
const vc = new THREE.PerspectiveCamera(), pl = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(); const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
export function renderReflection(r, scene, cam, y, rt, U) {
  // 카메라를 수면에 대해 뒤집는다
  const p = cam.position; vc.position.set(p.x, 2 * y - p.y, p.z); const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), u = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); f.y = -f.y; u.y = -u.y; vc.up.copy(u); vc.lookAt(vc.position.x + f.x, vc.position.y + f.y, vc.position.z + f.z); vc.far = cam.far; vc.near = cam.near; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
  REFL.uReflM.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  pl.setComponents(0, 1, 0, -(y - 0.01)); pl.applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = vc.projectionMatrix.elements; qv.x = (Math.sign(cp.x) + P[8]) / P[0]; qv.y = (Math.sign(cp.y) + P[9]) / P[5]; qv.z = -1; qv.w = (1 + P[10]) / P[14]; cp.multiplyScalar(2 / cp.dot(qv)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
  const keep = U.uCam.value.clone(); U.uCam.value.copy(vc.position); const hid = []; scene.traverseVisible((o) => { if (o.userData.noRefl) hid.push(o); }); hid.forEach((o) => (o.visible = false)); r.setRenderTarget(rt); r.clear(); r.render(scene, vc); hid.forEach((o) => (o.visible = true)); U.uCam.value.copy(keep); REFL.tRefl.value = rt.texture;
}
