// Magpies and crows (ojak): flocks gather, stream in and lock wings into the bridge.
// Each bird's state is a pure function of T: orbit in a flock -> Hermite flight -> slot on the arch.
import * as THREE from 'three';
import { BR, deckY, deckSlope, landTime, rng, gauss, clamp, sstep } from './util.js';

// ---------- geometry (local: forward +z, up +y, wings along x) ----------
function birdGeometry() {
  const P = [], CM = [], CC = [], PART = [];
  const BLK = [0.016, 0.018, 0.024], WHT = [0.36, 0.37, 0.4], CRW = [0.018, 0.019, 0.026];
  const tri = (a, b, c, cm, cc, part) => {
    P.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) {
      CM.push(...(Array.isArray(cm[0]) ? cm[i] : cm));
      CC.push(...cc);
      PART.push(part);
    }
  };
  const quad = (a, b, c, d, cm, cc, part) => {
    tri(a, b, c, cm, cc, part);
    tri(a, c, d, cm, cc, part);
  };
  // body: stretched octahedron
  const F = [0, 0.012, 0.15], B = [0, 0, -0.1], Lf = [-0.036, 0, 0.02], Rt = [0.036, 0, 0.02], Tp = [0, 0.038, 0.03], Bt = [0, -0.042, 0.0];
  tri(F, Tp, Lf, BLK, CRW, 0); tri(F, Rt, Tp, BLK, CRW, 0);
  tri(B, Lf, Tp, BLK, CRW, 0); tri(B, Tp, Rt, BLK, CRW, 0);
  tri(F, Lf, Bt, BLK, CRW, 0); tri(F, Bt, Rt, BLK, CRW, 0);
  tri(B, Bt, Lf, WHT, CRW, 0); tri(B, Rt, Bt, WHT, CRW, 0); // magpie white belly
  // head + beak
  const H = [0, 0.03, 0.15], hs = 0.03;
  const hx = [[H[0] - hs, H[1], H[2]], [H[0] + hs, H[1], H[2]], [H[0], H[1] + hs, H[2]], [H[0], H[1] - hs, H[2]], [H[0], H[1], H[2] + hs], [H[0], H[1], H[2] - hs]];
  tri(hx[4], hx[2], hx[0], BLK, CRW, 0); tri(hx[4], hx[1], hx[2], BLK, CRW, 0);
  tri(hx[4], hx[0], hx[3], BLK, CRW, 0); tri(hx[4], hx[3], hx[1], BLK, CRW, 0);
  tri(hx[5], hx[0], hx[2], BLK, CRW, 0); tri(hx[5], hx[2], hx[1], BLK, CRW, 0);
  const bk = [0, 0.025, 0.225];
  tri(hx[4], [-0.008, 0.03, 0.17], bk, BLK, CRW, 0); tri(hx[4], bk, [0.008, 0.03, 0.17], BLK, CRW, 0);
  // tail (long on magpies; shortened in the shader for crows)
  quad([-0.018, 0.005, -0.08], [0.018, 0.005, -0.08], [0.04, 0.0, -0.36], [-0.04, 0.0, -0.36], BLK, CRW, 2);
  // wings
  for (const s of [-1, 1]) {
    const x = (v) => [v[0] * s, v[1], v[2]];
    // scapular strip (white on magpies)
    quad(x([0.03, 0.01, 0.07]), x([0.1, 0.008, 0.07]), x([0.1, 0.008, 0.0]), x([0.03, 0.01, -0.0]), WHT, CRW, 1);
    quad(x([0.03, 0.01, 0.0]), x([0.1, 0.008, 0.0]), x([0.12, 0.006, -0.07]), x([0.03, 0.01, -0.06]), BLK, CRW, 1);
    quad(x([0.1, 0.008, 0.07]), x([0.15, 0.006, 0.065]), x([0.15, 0.006, -0.075]), x([0.12, 0.006, -0.07]), BLK, CRW, 1);
    // primaries: white inner webs, black tips
    quad(x([0.15, 0.006, 0.065]), x([0.25, 0.004, 0.035]), x([0.25, 0.004, -0.07]), x([0.15, 0.006, -0.075]), WHT, CRW, 1);
    quad(x([0.25, 0.004, 0.035]), x([0.33, 0.0, -0.01]), x([0.31, 0.0, -0.075]), x([0.25, 0.004, -0.07]), BLK, CRW, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('colM', new THREE.Float32BufferAttribute(CM, 3));
  g.setAttribute('colC', new THREE.Float32BufferAttribute(CC, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(PART, 1));
  return g;
}

const VS = /* glsl */ `
attribute vec3 colM, colC; attribute float aPart; attribute vec4 aFlap;
varying vec3 vW, vCol; varying float vGlow, vKind;
vec2 rot(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(v.x*c - v.y*s, v.x*s + v.y*c); }
void main(){
  vec3 p = position;
  float ph = aFlap.x, amp = aFlap.y;
  if (aPart > 0.5 && aPart < 1.5) {
    float side = sign(p.x);
    float sx = abs(p.x) - 0.03;
    float a1 = amp * sin(ph) * 0.95 + 0.16;
    float a2 = amp * sin(ph - 0.9) * 0.5;
    const float E = 0.13;
    vec2 q = sx < E ? rot(vec2(sx, p.y), a1) : rot(vec2(E, 0.0), a1) + rot(vec2(sx - E, p.y), a1 + a2);
    p.x = side * (0.03 + q.x);
    p.y = q.y;
    p.z -= 0.05 * sx * amp * cos(ph);
  } else {
    p.y -= 0.012 * amp * sin(ph);
  }
  if (aPart > 1.5 && p.z < -0.09) p.z = -0.09 + (p.z + 0.09) * mix(0.55, 1.0, aFlap.z);
  vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0);
  vW = w.xyz;
  vCol = mix(colC, colM, aFlap.z);
  vKind = aFlap.z;
  vGlow = aFlap.w;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FS = /* glsl */ `
uniform vec3 uMoonDir, uFogCol; uniform float uFogD, uTime;
varying vec3 vW, vCol; varying float vGlow, vKind;
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
  vec3 V = normalize(cameraPosition - vW);
  if (dot(n, V) < 0.0) n = -n;
  float moon = max(dot(n, uMoonDir), 0.0);
  float under = max(-n.y, 0.0);
  float sky = max(n.y, 0.0);
  vec3 light = vec3(0.50, 0.56, 0.80) * moon * 0.55 + vec3(0.32, 0.52, 1.0) * under * 0.6 + vec3(0.12, 0.14, 0.26) * sky * 0.8 + 0.04;
  vec3 col = vCol * light;
  float dark = 1.0 - smoothstep(0.1, 0.5, vCol.g);
  vec3 Hm = normalize(uMoonDir + V);
  float sp = pow(max(dot(n, Hm), 0.0), 18.0) + 0.6 * pow(max(dot(n, normalize(vec3(0.0, -1.0, 0.0) + V)), 0.0), 10.0);
  col += mix(vec3(0.05, 0.10, 0.22), vec3(0.06, 0.32, 0.38), vKind) * sp * dark * 0.5;
  float rim = pow(1.0 - abs(dot(n, V)), 3.0);
  col += vec3(0.25, 0.40, 0.85) * rim * 0.05;
  col += vec3(1.0, 0.74, 0.44) * vGlow * (0.3 + 0.55 * (1.0 - dark));
  float d = length(cameraPosition - vW);
  col = mix(col, uFogCol, 1.0 - exp(-pow(d * uFogD, 2.0)));
  gl_FragColor = vec4(col, 1.0);
}`;

export function createBirds(U) {
  const r = rng(101);
  const birds = [];

  // ---- bridge slots ----
  const dx = 0.27;
  let col = 0;
  for (let x0 = -BR.L + 0.12; x0 <= BR.L - 0.1; x0 += dx, col++) {
    const add = (x, y, z, layer) => birds.push({ x, y, z, layer, slot: true });
    for (let k = 0; k < 7; k++) {
      const x = x0 + (r() - 0.5) * 0.1 + (k % 2) * dx * 0.5;
      add(x, deckY(x) - 0.075 + (r() - 0.5) * 0.04 + ((col + k) % 3) * 0.012, -1.05 + k * 0.35 + (r() - 0.5) * 0.06, 0);
    }
    for (let k = 0; k < 6; k++) {
      const x = x0 + (r() - 0.5) * 0.12 + dx * 0.25;
      add(x, deckY(x) - 0.27 + (r() - 0.5) * 0.06, -0.875 + k * 0.35 + (r() - 0.5) * 0.06, 1);
    }
    for (const s of [-1, 1]) {
      const x = x0 + (r() - 0.5) * 0.08;
      add(x, deckY(x) + 0.1 + r() * 0.05, s * (1.3 + r() * 0.06), s < 0 ? 2 : 3);
    }
  }
  const nSlot = birds.length;
  // ---- free flyers circling the bridge ----
  for (let i = 0; i < 300; i++) birds.push({ slot: false });

  const tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();

  for (const b of birds) {
    b.kind = r() < 0.56 ? 1 : 0; // 1 magpie, 0 crow
    b.scale = 0.92 + r() * 0.2;
    b.ph = r() * 6.283;
    b.fF = 2.6 + r() * 1.2; // flapping Hz in flight
    if (b.slot) {
      b.ta = landTime(b.x, (r() - 0.5) * 0.9 + (b.layer === 1 ? -0.35 : 0) + (b.layer >= 2 ? 0.25 : 0));
      b.D = 2.3 + r() * 1.3;
      b.ts = b.ta - b.D;
      b.fR = b.layer >= 2 ? 1.1 + r() * 0.5 : 0.45 + r() * 0.3;
      b.aR = b.layer >= 2 ? 0.42 : 0.12;
      // heading of the resting bird: rows alternate, rails face outward
      const h = b.layer === 2 ? -1 : b.layer === 3 ? 1 : (Math.round((b.z + 1.05) / 0.35) % 2 ? 1 : -1);
      b.h = h;
      const t = new THREE.Vector3(1, deckSlope(b.x), 0).normalize();
      X.copy(t).multiplyScalar(h);
      Z.set(0, 0, h);
      Y.crossVectors(Z, X);
      tmpM.makeBasis(X, Y, Z);
      b.qSlot = new THREE.Quaternion().setFromRotationMatrix(tmpM);
      b.qSlot.multiply(tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (r() - 0.5) * 0.5));
      if (b.layer >= 2) b.qSlot.multiply(tmpQ.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.25));
      // flock this bird gathers in before it comes down
      const side = Math.abs(b.x) < 0.5 ? (r() < 0.5 ? -1 : 1) : Math.sign(b.x);
      b.c0 = new THREE.Vector3(side * (24 + gauss(r) * 4), 15 + gauss(r) * 3, -26 + gauss(r) * 5);
      b.c1 = new THREE.Vector3(side * (12 + gauss(r) * 3), 8 + gauss(r) * 2, -9 + gauss(r) * 3);
      b.or = 2 + r() * 4.5;
      b.ow = (0.7 + r() * 0.6) * (r() < 0.5 ? 1 : -1) * (side);
      b.ou = new THREE.Vector3(1, (r() - 0.5) * 0.6, 0).normalize();
      b.ov = new THREE.Vector3(0, (r() - 0.5) * 0.6, 1).normalize();
      b.v1 = new THREE.Vector3(0, -0.9, 2.2 * h).applyAxisAngle(new THREE.Vector3(0, 1, 0), (r() - 0.5) * 0.6);
      b.p1 = new THREE.Vector3(b.x, b.y, b.z);
    } else {
      b.cy = 8.0 + r() * 8;
      b.rx = 12 + r() * 16;
      b.rz = 7 + r() * 12;
      b.cz = -4 - r() * 8;
      b.w = (0.18 + r() * 0.2) * (r() < 0.5 ? 1 : -1);
      b.a0 = r() * 6.283;
      b.vy = 1 + r() * 2;
    }
  }

  // position of a bird at time t (pure)
  const orbit = (b, t, out) => {
    const k = clamp(t / 8.5, -0.2, 1);
    out.lerpVectors(b.c0, b.c1, k);
    const a = b.ow * t + b.ph;
    out.addScaledVector(b.ou, Math.cos(a) * b.or).addScaledVector(b.ov, Math.sin(a) * b.or);
    return out;
  };
  const o0 = new THREE.Vector3(), o1 = new THREE.Vector3(), v0 = new THREE.Vector3();
  const posAt = (b, t, out) => {
    if (!b.slot) {
      const a = b.a0 + b.w * t;
      return out.set(Math.cos(a) * b.rx, b.cy + Math.sin(t * 0.35 * b.vy + b.a0) * 1.6, b.cz + Math.sin(a) * b.rz);
    }
    if (t <= b.ts) return orbit(b, t, out);
    if (t >= b.ta) {
      const s = t - b.ta;
      out.copy(b.p1);
      out.y += 0.12 * Math.exp(-s * 3.2) * Math.sin(s * 9) + 0.008 * Math.sin(t * 1.3 + b.ph);
      return out;
    }
    // Hermite from the flock to the slot
    orbit(b, b.ts, o0);
    orbit(b, b.ts + 0.05, o1);
    v0.subVectors(o1, o0).multiplyScalar(20);
    const u = (t - b.ts) / b.D, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    out.copy(o0).multiplyScalar(h00).addScaledVector(v0, h10 * b.D).addScaledVector(b.p1, h01).addScaledVector(b.v1, h11 * b.D);
    return out;
  };

  const geo = birdGeometry();
  const N = birds.length;
  const flap = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  flap.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aFlap', flap);
  const mat = new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    side: THREE.DoubleSide,
    uniforms: { uMoonDir: U.uMoonDir, uFogCol: U.uFogCol, uFogD: U.uFogD, uTime: U.uTime },
  });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;

  const p = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3();
  const q = new THREE.Quaternion(), qEnd = new THREE.Quaternion(), S = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const basisQ = (fwd, roll, outQ) => {
    Z.copy(fwd).normalize();
    X.crossVectors(up, Z);
    if (X.lengthSq() < 1e-6) X.set(1, 0, 0);
    X.normalize();
    Y.crossVectors(Z, X);
    tmpM.makeBasis(X, Y, Z);
    outQ.setFromRotationMatrix(tmpM);
    outQ.multiply(tmpQ.setFromAxisAngle(Z.set(0, 0, 1), roll));
    return outQ;
  };
  const fwdQ = (b, t, outQ) => {
    const h = 0.04;
    posAt(b, t - h, pa);
    posAt(b, t + h, pb);
    vel.subVectors(pb, pa);
    posAt(b, t, p);
    acc.copy(pa).add(pb).addScaledVector(p, -2);
    X.crossVectors(up, vel).normalize();
    const roll = clamp(-acc.dot(X) * 64, -0.9, 0.9);
    return basisQ(vel, roll, outQ);
  };

  return {
    mesh,
    update(T) {
      const fa = flap.array;
      for (let i = 0; i < N; i++) {
        const b = birds[i];
        let amp, phase, glow = 0;
        if (b.slot && T >= b.ta) {
          const s = T - b.ta;
          if (s < 0.45) {
            fwdQ(b, b.ta - 0.02, qEnd);
            q.slerpQuaternions(qEnd, b.qSlot, sstep(0, 0.45, s));
          } else q.copy(b.qSlot);
          posAt(b, T, p);
          const k = sstep(0, 0.7, s);
          amp = b.aR + (1 - k) * 0.9;
          phase = b.ph + 6.283 * (b.fF * b.ta + b.fR * s);
          glow = Math.exp(-s * 2.6) * 0.8;
        } else {
          fwdQ(b, T, q);
          amp = clamp(0.85 + 0.35 * Math.sin(T * 0.8 + b.ph * 3), 0.35, 1.1);
          phase = b.ph + 6.283 * b.fF * T;
        }
        if (b.slot) {
          // ripple of light along the bridge when the lovers' hands meet
          const w = (T - 15.55) * 10;
          if (w > 0) glow += 0.55 * Math.exp(-((Math.abs(b.x) - w) ** 2) / 3) * Math.exp(-(T - 15.55) * 0.35);
          glow += 0.03 * sstep(15.6, 17.5, T) * (b.layer === 0 ? 1 : 0.4);
        }
        S.setScalar(b.scale);
        tmpM.compose(p, q, S);
        mesh.setMatrixAt(i, tmpM);
        fa[i * 4] = phase;
        fa[i * 4 + 1] = amp;
        // resting deck birds show less white from above so the deck reads as one feathered mass
        fa[i * 4 + 2] = b.slot && b.layer < 2 ? b.kind * (1 - 0.6 * sstep(b.ta, b.ta + 0.8, T)) : b.kind;
        fa[i * 4 + 3] = glow;
      }
      mesh.instanceMatrix.needsUpdate = true;
      flap.needsUpdate = true;
    },
    count: N,
    nSlot,
  };
}

// ---------- the feathered mass under the deck birds (revealed as the bridge is built) ----------
import { BUILD } from './util.js';
export function createBridgeBase(U) {
  const sec = [[-1.18, -0.05], [-1.3, -0.16], [-1.26, -0.34], [-0.9, -0.5], [0, -0.56], [0.9, -0.5], [1.26, -0.34], [1.3, -0.16], [1.18, -0.05], [0, -0.03]];
  const NX = 160, NS = sec.length;
  const pos = [], idx = [];
  for (let i = 0; i <= NX; i++) {
    const x = -BR.L + (2 * BR.L * i) / NX;
    const taper = Math.min(1, (BR.L - Math.abs(x)) / 1.2 + 0.25);
    for (const [z, dy] of sec) pos.push(x, deckY(x) + dy * taper, z * (0.85 + 0.15 * taper));
  }
  for (let i = 0; i < NX; i++)
    for (let k = 0; k < NS; k++) {
      const a = i * NS + k, b = i * NS + ((k + 1) % NS), c = a + NS, d = b + NS;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: U.uTime, uMoonDir: U.uMoonDir, uFogCol: U.uFogCol, uFogD: U.uFogD, uMeet: U.uMeet },
    vertexShader: /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uMeet; uniform vec3 uMoonDir, uFogCol; uniform float uFogD; varying vec3 vW;
      float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      void main(){
        float ax = abs(vW.x) / ${BR.L.toFixed(1)};
        float ta = ${BUILD.t0.toFixed(2)} + ${BUILD.span.toFixed(2)} * pow(max(1.0 - ax, 0.0), 0.85) + 0.55;
        float jit = (h12(vec2(floor(vW.x * 9.0), 1.0)) - 0.5) * 0.35;
        if (uTime < ta + jit) discard;
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        vec3 V = normalize(cameraPosition - vW);
        if (dot(n, V) < 0.0) n = -n;
        // overlapping feather scales
        vec2 q = vec2(vW.x * 11.0, vW.z * 8.0 + vW.y * 8.0);
        q.x += floor(q.y) * 0.5;
        vec2 f = fract(q) - vec2(0.5, 0.0);
        float scale = smoothstep(0.42, 0.5, length(f * vec2(1.0, 0.8)));
        float h = h12(floor(q));
        vec3 base = vec3(0.012, 0.014, 0.02) * (0.7 + 0.6 * h);
        base += vec3(0.012, 0.026, 0.03) * scale * (0.5 + h);        // iridescent feather edges
        base = mix(base, vec3(0.32, 0.33, 0.36), step(0.86, h) * (1.0 - scale) * 0.6); // a few white magpie feathers
        float under = max(-n.y, 0.0), moon = max(dot(n, uMoonDir), 0.0);
        vec3 col = base * (vec3(0.32, 0.52, 1.0) * under * 0.9 + vec3(0.5, 0.56, 0.8) * moon * 0.6 + 0.12);
        float rim = pow(1.0 - abs(dot(n, V)), 3.0);
        col += vec3(0.18, 0.3, 0.7) * rim * 0.04;
        // the building front glows for a moment
        col += vec3(1.0, 0.75, 0.45) * exp(-(uTime - ta - jit) * 3.0) * 0.06;
        float d = length(cameraPosition - vW);
        col = mix(col, uFogCol, 1.0 - exp(-pow(d * uFogD, 2.0)));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const m = new THREE.Mesh(g, mat);
  return m;
}
