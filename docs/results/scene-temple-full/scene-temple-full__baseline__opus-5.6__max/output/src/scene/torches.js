import * as THREE from 'three';
import { U, NT, NS, R, rt, rng } from '../engine/core.js';
import { Mesh3 } from '../engine/geo.js';
import { casterMat, plainMat } from '../engine/materials.js';
import { clamp, lerp, sstep } from '../timeline.js';

const hash = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
const n1 = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i + s * 17.3) * (1 - u) + hash(i + 1 + s * 17.3) * u; };

const SOFT = 1.9; // 그림자 자리를 주고받을 때 서서히 바뀌는 폭(m). 횃불 간격과 비슷하게 둔다

/* 횃불 한 벌: 자리 목록, 점화와 깜빡임, 그림자, 불꽃과 불티 */
export class Torches {
  constructor() { this.list = []; this.casters = new THREE.Scene(); this.casters.matrixWorldAutoUpdate = true; this.casterMats = []; }
  add(o) { const T = { group: null, power: 1, cue: 0, scale: 1, axis: [0, 1], seed: this.list.length * 3.7 + 1, ...o }; this.list.push(T); return T; }

  build() {
    const n = this.list.length;
    // 횃대
    const metal = new Mesh3(), wood = new Mesh3();
    metal.lathe([[0, -0.02], [0.05, 0], [0.056, 0.035], [0.045, 0.05], [0.0, 0.05]], { seg: 12, c: [0, -0.02, 0] });
    metal.lathe([[0.040, -0.34], [0.046, -0.325], [0.046, -0.285], [0.040, -0.27]], { seg: 12 });
    metal.tube([[0, -0.31, -0.03], [0, -0.345, -0.09], [0, -0.34, -0.15], [0, -0.30, -0.19]], 0.014, { seg: 6 });
    metal.lathe([[0.0, 0], [0.058, 0], [0.058, 0.016], [0.0, 0.018]], { seg: 12, post: (x, y, z) => [x, z - 0.30, y - 0.205] });
    wood.lathe([[0.0, -0.52], [0.019, -0.51], [0.024, -0.3], [0.030, -0.04], [0.032, 0.0]], { seg: 8, sub: 2, rough: 0.01 });
    wood.lathe([[0.036, 0.02], [0.056, 0.05], [0.062, 0.10], [0.052, 0.15], [0.03, 0.175], [0, 0.18]], { seg: 10, sub: 2, rough: 0.05, seed: 3, tone: 0.1 });
    this.metalGeo = metal.build(); this.woodGeo = wood.build();
    this.metalMat = plainMat({ color: [0.20, 0.13, 0.07], rough: 0.5, metal: 0.8 });
    this.woodMat = plainMat({ color: [0.085, 0.05, 0.028], rough: 0.9 });
    for (const t of this.list) {
      if (t.bowl) continue;
      const a = new THREE.Mesh(this.metalGeo, this.metalMat), b = new THREE.Mesh(this.woodGeo, this.woodMat);
      const g = new THREE.Group(); g.add(a, b);
      // axis 방향으로 살짝 기운 횃대
      g.rotation.set(0, Math.atan2(t.axis[0], t.axis[1]), 0); a.rotation.x = b.rotation.x = 0.24; g.scale.setScalar(t.scale);
      g.position.set(t.p[0], t.p[1] - 0.14 * t.scale, t.p[2]); t.group.add(g); t.obj = g;
    }
    // 불꽃과 불티(인스턴스)
    const quad = new THREE.InstancedBufferGeometry(); quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);
    this.iA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.iB = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage);
    quad.setAttribute('iA', this.iA); quad.setAttribute('iB', this.iB); quad.instanceCount = n;
    const depthTest = `uniform sampler2D tDepth; uniform vec2 uNF,uPx; float lin(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); } float soft(float z,float k){ return clamp((lin(texture(tDepth,gl_FragCoord.xy*uPx).r)-z)/k,0.,1.); }`;
    this.fxU = { uT: U.uT, tNoise: U.tNoise, tDepth: { value: null }, uNF: { value: null }, uPx: { value: null } };
    const add = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, premultipliedAlpha: true };
    this.flameMat = new THREE.ShaderMaterial({ ...add, uniforms: this.fxU,
      vertexShader: `attribute vec4 iA; attribute vec2 iB; varying vec2 vU; varying vec3 vI; varying float vZ; uniform vec3 uCam;
        void main(){ vU=position.xy; vI=vec3(iB.x,iB.y,iA.w); vec3 c=iA.xyz; vec3 f=c-cameraPosition; vec3 r=normalize(vec3(-f.z,0.,f.x)); vec3 w=c+r*position.x*.21*iA.w+vec3(0.,(position.y*.66-.085)*iA.w,0.); vec4 e=viewMatrix*vec4(w,1.); vZ=-e.z; gl_Position=projectionMatrix*e; if(iB.x<.002) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: `precision highp float; uniform float uT; uniform sampler2D tNoise; varying vec2 vU; varying vec3 vI; varying float vZ; ${depthTest}
        void main(){ float s=vI.y, lv=min(vI.x,1.6); vec2 p=vU; float t=uT*1.15+s*7.;
          vec2 a=textureLod(tNoise,vec2(p.x*.16+s*.37,p.y*.30-t*.62),0.).rg-.5, b=textureLod(tNoise,vec2(p.x*.40-s*.21,p.y*.62-t*1.35),0.).gr-.5; float e=textureLod(tNoise,vec2(p.x*.9+s,p.y*1.1-t*2.1),0.).r-.5;
          p.x+=(a.x*1.5+b.x*.75+e*.28)*smoothstep(.02,.95,p.y)*1.15+.05*sin(t*2.3);
          float y=p.y/(.50+.34*lv)+ (a.y*.38+b.y*.30)*smoothstep(.1,.7,p.y);
          float w=.66*pow(max(y+.03,0.),.40)*pow(max(1.-y,0.),.80)+.0001;
          float d=1.-abs(p.x)/w; d=y<1.?d:-1.; float body=smoothstep(.0,.55,d+ (b.y+e)*.5*smoothstep(.15,.9,y)); float core=smoothstep(.34,1.10,d-(y-.18)*.80);
          float root=smoothstep(.0,.10,p.y);
          vec3 c=vec3(1.,.17,.012)*body*1.5+vec3(1.,.40,.045)*body*body*3.0+vec3(1.,.72,.26)*core*5.2; c*=mix(.6,1.,root); c+=vec3(.08,.16,.5)*.35*body*(1.-smoothstep(.0,.16,p.y));
          gl_FragColor=vec4(c*lv*1.5*soft(vZ,.06),0.); }` });
    this.flames = new THREE.Mesh(quad, this.flameMat); this.flames.frustumCulled = false;
    // 불티
    const K = 14, eg = new THREE.InstancedBufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); eg.setIndex([0, 1, 2, 0, 2, 3]);
    this.eA = new THREE.InstancedBufferAttribute(new Float32Array(n * K * 4), 4).setUsage(THREE.DynamicDrawUsage); const eR = new Float32Array(n * K * 4), r = rng(5); for (let i = 0; i < eR.length; i++) eR[i] = r();
    eg.setAttribute('iA', this.eA); eg.setAttribute('iR', new THREE.InstancedBufferAttribute(eR, 4)); eg.instanceCount = n * K; this.K = K;
    this.emberMat = new THREE.ShaderMaterial({ ...add, uniforms: this.fxU,
      vertexShader: `attribute vec4 iA,iR; varying vec2 vU; varying float vK,vZ; uniform float uT;
        void main(){ float k=fract(uT*(.28+.35*iR.x)+iR.y*7.); vec3 c=iA.xyz; float a=iR.z*6.283; c+=vec3(cos(a),0.,sin(a))*(.03+.16*k*k)+vec3(sin(uT*3.1+iR.w*30.),0.,cos(uT*2.7+iR.w*50.))*.05*k; c.y+=.12+k*(.55+.9*iR.w); vK=iA.w*(1.-k)*smoothstep(0.,.08,k)*step(.35,iR.y); vU=position.xy; vec4 e=viewMatrix*vec4(c,1.); float s=max(.0022+.0030*iR.w,.0007*-e.z); e.xy+=position.xy*s; vZ=-e.z; gl_Position=projectionMatrix*e; if(vK<.01) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: `precision highp float; varying vec2 vU; varying float vK,vZ; ${depthTest} void main(){ float d=1.-dot(vU,vU); if(d<0.) discard; gl_FragColor=vec4(vec3(1.,.36,.06)*d*vK*16.*soft(vZ,.03),0.); }` });
    this.embers = new THREE.Mesh(eg, this.emberMat); this.embers.frustumCulled = false;
    this.fx = new THREE.Scene(); this.fx.add(this.flames, this.embers); this.fx.matrixWorldAutoUpdate = false;
    // 그림자 아틀라스(3x2)
    this.setShadow(512);
  }
  setShadow(size) {
    if (this.sh) { this.sh.depthTexture.dispose(); this.sh.dispose(); }
    const d = new THREE.DepthTexture(size * 3, size * 2, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
    this.cell = size; this.sh = new THREE.WebGLRenderTarget(size * 3, size * 2, { depthTexture: d, depthBuffer: true, generateMipmaps: false });
    U.tTorchSh.value = d; R.gl.setRenderTarget(this.sh); R.gl.clear(true, true, false); // 횃불이 켜지기 전에도 읽을 수 있게 비워 둔다
  }
  caster(mesh, o = {}) { // 그림자를 드리우는 물체 등록(지오메트리는 공유)
    const key = o.flex ? 1 : 0; this.casterMats[key] = this.casterMats[key] || casterMat(o);
    const c = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, this.casterMats[key], mesh.count) : new THREE.Mesh(mesh.geometry, this.casterMats[key]);
    if (mesh.isInstancedMesh) c.instanceMatrix = mesh.instanceMatrix; c.frustumCulled = false; c.matrixAutoUpdate = false; c.userData.src = mesh; c.userData.zone = o.zone; this.casters.add(c);
  }

  update(t, cam, zone, shadows) {
    const act = [];
    for (let i = 0; i < this.list.length; i++) {
      const T = this.list[i], cue = typeof T.cue === 'function' ? T.cue(t) : T.cue, dt = t - cue, s = T.seed;
      let lv = dt <= 0 ? 0 : clamp(dt / 0.13) * (1 + 1.15 * Math.exp(-dt * 5.5) - 0.35 * Math.exp(-Math.pow((dt - 0.42) * 7, 2)));
      const f = 0.80 + 0.26 * n1(t * 7.3, s) + 0.16 * n1(t * 17, s + 3) - 0.10 * Math.pow(n1(t * 3.1, s + 7), 3) * 2; lv *= f;
      const g = T.group, gx = g.position.x, gy = g.position.y, gz = g.position.z;
      const w = T.w = T.w || [0, 0, 0]; w[0] = T.p[0] + gx; w[1] = T.p[1] + gy; w[2] = T.p[2] + gz;
      const vis = g.visible && lv > 0.002; const k = vis ? lv : 0;
      this.iA.setXYZW(i, w[0], w[1] + 0.03 * T.scale, w[2], T.scale); this.iB.setXY(i, k, s);
      for (let q = 0; q < this.K; q++) this.eA.setXYZW(i * this.K + q, w[0], w[1] + 0.05, w[2], k);
      if (!vis) continue;
      const ahead = (w[0] - cam[0]) * zone.dir[0] + (w[2] - cam[2]) * zone.dir[1], dist = Math.hypot(w[0] - cam[0], w[1] - cam[1], w[2] - cam[2]);
      const back = sstep(-4.2, -2.6, ahead), fadeK = g === zone.past ? back * zone.pastK : zone.hall ? 1 : back; // 지나온 횃불은 계산에서 빼야 홀의 먼 횃불이 밀려나지 않는다
      if (fadeK < 0.01) continue;
      const sw = T.sway ? T.sway * (n1(t * 1.3, s + 23) * 1.4 + n1(t * 2.9, s + 29) * 0.6 - 1) : 0; // 외풍에 불꽃이 벽을 따라 기운다. 부조 위의 그림자가 함께 쓸린다
      const j = 0.030 * T.scale, qx = Math.abs(T.axis[0]) > 0.9 ? 1.1 : 2, qz = T.sway ? 1.1 : 2; // 불꽃이 잘게 떠는 폭. 복도에서는 줄여서 모서리 그림자가 번쩍이지 않고 미끄러지게 한다
      act.push({ x: w[0] + T.axis[1] * sw + (n1(t * 9.1, s + 11) - 0.5) * j * qx, y: w[1] + 0.17 * T.scale + (n1(t * 8.3, s + 13) - 0.5) * j * 1.6, z: w[2] - T.axis[0] * sw + (n1(t * 9.7, s + 17) - 0.5) * j * qz, i: lv * T.power * fadeK * 6.0, dist, T, pri: dist + (T.prio ? -14 * (1 - zone.hallK) : 0) + 8 * (1 - fadeK) }); // 그림자는 이 순서로 나눈다. 값이 이어져서 순서가 바뀔 때도 튀지 않는다
    }
    this.iA.needsUpdate = this.iB.needsUpdate = this.eA.needsUpdate = true;
    act.sort((a, b) => a.pri - b.pri);
    const n = Math.min(NT, act.length), few = Math.min(4, shadows), ns = Math.min(zone.hall ? few : shadows, n); // 홀은 그림자를 드리울 물체가 많아 네 개만 쓴다
    const pri = i => (i < act.length ? act[i].pri : n ? act[act.length - 1].pri + SOFT : 0), limit = lerp(pri(ns), pri(Math.min(few, ns)), zone.slim); // 이 순서 밖의 그림자는 서서히 지운다
    for (let i = 0; i < n; i++) U.uTorch.value[i].set(act[i].x, act[i].y, act[i].z, act[i].i);
    U.uTorchN.value = n; U.uShN.value = ns;
    for (let i = 0; i < NS; i++) { if (i < ns) { const a = act[i]; U.uShA.value[i].set(a.T.axis[0], a.T.axis[1], clamp((limit - a.pri) / SOFT), 0); } else U.uShA.value[i].set(0, 1, 0, 0); }
    this.ns = ns; this.act = act;
  }

  renderShadows(zoneId) {
    if (!this.ns) return;
    const gl = R.gl, c0 = this.cell;
    for (const c of this.casters.children) { const s = c.userData.src; c.visible = (c.userData.zone === undefined || c.userData.zone.includes(zoneId)); if (c.visible) { s.updateWorldMatrix(true, false); c.matrix.copy(s.matrixWorld); c.matrixWorld.copy(s.matrixWorld); } }
    gl.setRenderTarget(this.sh); gl.clear(true, true, false);
    for (let i = 0; i < this.ns; i++) {
      for (const m of this.casterMats) if (m) { m.uniforms.uL.value.copy(U.uTorch.value[i]); m.uniforms.uAx.value.copy(U.uShA.value[i]); m.uniformsNeedUpdate = true; }
      this.sh.viewport.set(i % 3 * c0, Math.floor(i / 3) * c0, c0, c0); this.sh.scissor.copy(this.sh.viewport); this.sh.scissorTest = true;
      gl.setRenderTarget(this.sh); gl.render(this.casters, DUMMY);
    }
    this.sh.scissorTest = false; this.sh.viewport.set(0, 0, this.sh.width, this.sh.height);
  }
  renderFx(target, C, w, h) {
    this.fxU.tDepth.value = C.tDepth.value; this.fxU.uNF.value = C.uNF.value; this.fxU.uPx.value = C.uPx.value;
    R.gl.setRenderTarget(target); R.gl.render(this.fx, this.cam); void w; void h;
  }
}
const DUMMY = new THREE.Camera();
void rt;
