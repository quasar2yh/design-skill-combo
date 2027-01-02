// 나무뿌리와 덩굴: 신전 얼굴을 움켜쥔 교살무화과, 회랑 천장의 잔뿌리, 보물실 구멍에서 물까지 늘어진 뿌리
import * as THREE from 'three';
import { TubeBuilder, resample } from '../lib/geo.js';
import { rng, fbm, clamp, mix, sstep } from '../lib/rng.js';
import { make } from '../materials.js';
import { L, levelAt, domeR } from '../layout.js';
import { lighten } from '../lib/lod.js';
const VS = /* glsl */`
attribute vec4 aTube; varying vec3 vP, vN; varying vec4 vTu; uniform float uSway;
void main(){ vec3 p=position; float px=2.*length(p-cameraPosition)/(projectionMatrix[1][1]*uRes.y); p+=normal*max(0.,px*.62-aTube.z); /* 한 픽셀보다 가늘어져 끊겨 보이지 않게 */ float hang=uSway*smoothstep(0.,2.5,aTube.y)/(1.+aTube.z*60.); p.x+=hang*.05*sin(uT*.9+p.y*.8+aTube.w*2.); p.z+=hang*.04*sin(uT*.7+p.y*.6+aTube.w*3.1); vP=p; vN=normal; vTu=aTube; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const FS = /* glsl */`
varying vec3 vP, vN; varying vec4 vTu; uniform vec3 uTint; uniform float uSway;
void main(){ vec3 N=normalize(vN); vec2 uv=vTu.xy; vec4 a=texture2D(tNoise,vec2(uv.x*.42+vTu.w*.3,uv.y*.33)), b=texture2D(tNoise,vec2(uv.x*1.3,uv.y*1.9+vTu.w)); vec4 ms=texture2D(tMoss,vP.xz*1.6+vP.yy*.9), s=texture2D(tStone,vec2(uv.x*.5,uv.y*.9));
  float f=a.a*.65+b.g*.35; vec3 al=mix(vec3(.030,.024,.017),vec3(.170,.140,.104),smoothstep(.25,.85,f))*(.65+.6*s.a)*uTint; float ro=.82-.25*smoothstep(.6,.9,b.r);
  vec3 T=normalize(cross(N,vec3(0.,1.,.01))); float sl=(a.a-.5)*1.3+(s.g*2.-1.)*.6; N=normalize(N+T*sl*.55-vec3(0.,(s.b*2.-1.)*.35,0.));
  float mo=smoothstep(.05,.45,N.y*.55+(b.r-.5)*1.5+(a.g-.5)+(ZONE==0?.02:-.42)); al=mix(al,mix(vec3(.022,.036,.008),vec3(.095,.120,.026),ms.r),mo); ro=mix(ro,.93,mo);
  if(uSway>0.){ al=vec3(.046,.039,.029)*uTint; ro=.85; vec3 v=normalize(uCam-vP); N=normalize(vec3(v.x,0.,v.z)+uBeamDir*.35); f=.7; } // 실뿌리: 굵기가 한 픽셀 안팎이라 결을 지우고 고르게 칠한다
  Surf q; q.P=vP; q.N=N; q.V=normalize(uCam-vP); q.N=normalize(q.N+q.V*max(0.,.02-dot(q.N,q.V))); q.alb=al; q.rough=ro; q.metal=0.; q.thin=0.; q.ao=.55+.45*smoothstep(.2,.7,f);
#if ZONE==0
  float sk=(.16+.34*sat(N.y*.6+.5)+.28*sat(N.z))*smoothstep(-.3,5.,vP.y+2.); q.bake=vec4(sk,0.,0.,.8);
#elif ZONE==1
  q.bake=vec4(.12*exp(min(vP.z,0.)*.45),.06*smoothstep(5.,0.,abs(vP.z+10.7)),0.,.8);
#else
  q.bake=vec4(0.,0.,.05+.16*smoothstep(7.,1.,length(vP-vec3(0.,0.,-33.))),.8);
#endif
  gl_FragColor=vec4(applyFog(shade(q),vP),1.); }`;
export const barkMat = (zone, tint, sway = 0) => make({ vs: VS, fs: FS, zone, depthWrite: !sway, // 실뿌리는 깊이를 남기지 않아 안개 합성에서 점선이 되지 않는다
  uniforms: { uTint: { value: new THREE.Vector3(...tint) }, uSway: { value: sway } } });
const mat = barkMat, HAIR = 7; // 깊이를 쓰지 않는 실뿌리는 불투명한 것들이 다 그려진 뒤에

/** 파사드 앞면 높이맵(z) */
function heightmap(pos) {
  const W = 200, H = 140, X0 = -9.9, X1 = 9.9, Y0 = -0.4, Y1 = 13; const m = new Float32Array(W * H).fill(-3.2);
  for (let i = 0; i < pos.length; i += 3) { const u = Math.round((pos[i] - X0) / (X1 - X0) * (W - 1)), v = Math.round((pos[i + 1] - Y0) / (Y1 - Y0) * (H - 1)); if (u < 0 || v < 0 || u >= W || v >= H) continue; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = clamp(v + b, 0, H - 1) * W + clamp(u + a, 0, W - 1); if (pos[i + 2] > m[q]) m[q] = pos[i + 2]; } }
  return (x, y) => { const u = clamp((x - X0) / (X1 - X0), 0, 1) * (W - 1), v = clamp((y - Y0) / (Y1 - Y0), 0, 1) * (H - 1); const i = Math.min(W - 2, Math.floor(u)), j = Math.min(H - 2, Math.floor(v)), a = u - i, b = v - j; return mix(mix(m[j * W + i], m[j * W + i + 1], a), mix(m[(j + 1) * W + i], m[(j + 1) * W + i + 1], a), b); };
}
export function facadeRoots(grp, sc) {
  const hz = heightmap(sc.facade.pos), R = rng(404), B = new TubeBuilder(); const paths = [];
  const walk = (x, y, r0, drift, seed, minR = 0.02, yEnd = -0.35) => { // 중력을 따라 흘러내리며 표면에 달라붙는다
    const p = []; let z = hz(x, y) + r0 * 0.4, r = r0, vx = drift; const st = 0.16; const y0 = y;
    while (y > yEnd && p.length < 160) { const sf = hz(x, y) + r * 0.45; z = z > sf ? Math.max(sf, z - 0.10) : sf; // 튀어나온 곳에서는 매달린다
      p.push([x, y, z, r]); vx += (fbm(x * 0.7 + seed, y * 0.5, seed * 3.1, 2) * 0.9 - vx * 0.35 + drift * 0.3) * 0.35; 
      const g = (hz(x + 0.25, y - 0.2) - hz(x - 0.25, y - 0.2)); vx -= clamp(g, -1.2, 1.2) * 0.07; // 골을 따라 흐른다
      { const ex = x / 3.9, ey = (y - 5.2) / 3.5, e = 1 - ex * ex - ey * ey; if (e > 0) vx += Math.sign(x || 1) * Math.min(0.9, 0.35 + e * 1.3); } // 얼굴은 비켜 간다
      if (Math.abs(x) < 2.9 && y < 3.4) vx += Math.sign(x || 1) * 0.35;
      x += vx * st; y -= st * (1 - 0.25 * Math.min(1, Math.abs(vx))); r = Math.max(minR, r0 * (0.42 + 0.58 * clamp((y - yEnd) / (y0 - yEnd), 0, 1)) * (0.9 + 0.2 * fbm(y * 1.1, seed, 0, 2))); }
    return p; };
  const main = [[5.9, 12.4, 0.34, -0.10], [5.0, 12.6, 0.24, 0.05], [6.9, 12.2, 0.30, 0.22], [4.4, 12.9, 0.17, 0.25], [7.7, 11.4, 0.22, 0.05], [8.6, 10.4, 0.2, -0.1], [-5.4, 12.0, 0.27, 0.10], [-6.6, 11.6, 0.30, -0.12], [-4.5, 12.4, 0.16, -0.20], [-7.5, 11.0, 0.19, 0.08], [-8.6, 10.2, 0.22, 0.05], [2.6, 12.8, 0.10, 0.5], [-2.3, 12.6, 0.10, -0.4]];
  main.forEach((m, i) => { const p = walk(m[0], m[1], m[2], m[3], i + 1); paths.push([p, m[2]]); 
    for (let k = 0; k < 5; k++) { const q = p[Math.floor(R.range(0.08, 0.72) * p.length)]; if (!q) continue; const c = walk(q[0], q[1], q[3] * R.range(0.28, 0.55), R.range(-0.9, 0.9), i * 7 + k + 20, 0.012, R.range(-0.3, 4.2)); paths.push([c, q[3] * 0.4]); if (R() < 0.6 && c.length > 8) { const e = c[Math.floor(c.length * 0.4)]; paths.push([walk(e[0], e[1], e[3] * 0.5, R.range(-1, 1), i * 9 + k + 90, 0.008, R.range(0, 5)), 0.03]); } } });
  const pts = []; paths.forEach(([p, r], i) => { if (p.length < 5) return; B.tube(p, r > 0.15 ? 14 : r > 0.06 ? 9 : 6, { lump: 0.20, seed: i * 1.3, flutes: r > 0.15 ? 4 : 0 }); if (i % 1 === 0) pts.push(...p.filter((_, k) => k % 3 === 1)); });
  // 윗입술과 눈썹에서 늘어진 실뿌리
  const H = new TubeBuilder(); for (let i = 0; i < 40; i++) { const low = R() < 0.62; const x = R.range(-3.3, 3.3), y = low ? R.range(3.55, 4.4) : R.range(7.0, 7.9); if (Math.abs(x) < 1.0 && low && R() < 0.55) continue; const z = hz(x, y) + 0.02; const len = Math.pow(R(), 1.4) * (low ? 1.5 : 1.9) + 0.35, r0 = R.range(0.006, 0.013), n = 10; const p = []; const bx = R.range(-0.05, 0.05), bz = R.range(-0.02, 0.06);
    for (let k = 0; k <= n; k++) { const t = k / n; p.push([x + bx * t * t + 0.010 * Math.sin(k * 0.9 + i) * t, y - len * t, z + bz * t * (2 - t) + 0.008 * Math.sin(k * 0.7 + i * 2) * t, r0 * (1 - 0.72 * t)]); } H.tube(p, 4, { lump: 0, seed: i }); } // 무게로 곧게 처진다
  const m1 = new THREE.Mesh(lighten(B.geometry()), mat(0, [1.15, 1.05, 0.92])); m1.name = 'facadeRoots'; m1.userData.noShadow = true; grp.add(m1); const m2 = new THREE.Mesh(H.geometry(), mat(0, [0.7, 0.65, 0.55], 1)); m2.userData.noShadow = true; m2.renderOrder = HAIR; grp.add(m2);
  return { pts, hz };
}
export function corridorRoots(grp) {
  const R = rng(505), B = new TubeBuilder(); // 무너진 천장에서 들어온 뿌리 + 곳곳의 실뿌리
  for (let i = 0; i < 9; i++) { const a = R() * 6.28; let x = 0.5 + Math.cos(a) * 0.35, z = L.shaft.z + Math.sin(a) * 0.5, y = 4.3; const r0 = R.range(0.02, 0.075), side = R() < 0.65 ? 1 : -0.3; const len = R.range(1.4, 4.2); const p = []; const sd = R() * 50; let t = 0; while (t < len) { p.push([x, y, z, r0 * Math.pow(1 - t / len, 0.6) + 0.003]); x += side * 0.05 * sstep(0, 1.2, t) * (x < 1.3 ? 1 : 0) + 0.05 * fbm(t * 1.3, sd, 1, 2); z += 0.07 * fbm(t * 1.1, sd, 7, 2); y -= 0.15; t += 0.15; } B.tube(p, r0 > 0.045 ? 9 : 6, { lump: 0.2, seed: i }); }
  const H = new TubeBuilder(); for (let i = 0; i < 150; i++) { const near = R() < 0.45; const z = near ? L.shaft.z + R.range(-1.1, 1.1) : R.range(-3.2, -19); const yb = levelAt(z); const x = near ? R.range(-0.3, 0.9) : R.range(-1.05, 1.05); const top = yb + 4.3 - Math.max(0, Math.abs(x) - 0.33) / 0.236 * 0.4; const len = near ? R.range(0.5, 2.1) : R.range(0.15, 1.0); const p = []; for (let k = 0; k <= 7; k++) p.push([x + 0.05 * Math.sin(k * 0.9 + i), top - len * k / 7, z + 0.05 * Math.cos(k * 0.8 + i * 1.7), mix(near ? 0.010 : 0.006, 0.0022, k / 7)]); H.tube(p, 4, { lump: 0, seed: i }); }
  grp.add(new THREE.Mesh(lighten(B.geometry()), mat(1, [1, 0.95, 0.85]))); const h = new THREE.Mesh(H.geometry(), mat(1, [0.8, 0.72, 0.6], 1)); h.renderOrder = HAIR; grp.add(h);
}
export function chamberRoots(grp, topY) {
  const R = rng(606), C = L.cha, B = new TubeBuilder(), H = new TubeBuilder();
  for (let i = 0; i < 17; i++) { const a = (i / 17) * 6.283 + R.range(-0.15, 0.15); const r0 = R.pick([0.07, 0.10, 0.16, 0.05]); let y = topY + 0.1, an = a; const p = []; const sd = R() * 90; const yEnd = R() < 0.6 ? L.water - 0.4 : R.range(0, 4.5); let da = 0;
    while (y > yEnd) { const rad = Math.max(L.holeR - 0.1, domeR(Math.min(topY - 0.05, y)) - 0.05 - r0 * 0.3); const sag = 0.35 * sstep(0, 1, (topY - y) / 3); p.push([C.x + Math.cos(an) * (rad - sag * 0.5), y, C.z + Math.sin(an) * (rad - sag * 0.5), r0 * mix(0.45, 1, clamp((y - yEnd) / (topY - yEnd), 0, 1))]); da += fbm(y * 0.7, sd, 2, 2) * 0.05 - da * 0.2; an += da * 0.5; y -= 0.17; }
    B.tube(p, r0 > 0.09 ? 12 : 8, { lump: 0.22, seed: i, flutes: r0 > 0.12 ? 3 : 0 });
    for (let k = 0; k < 3; k++) { const q = p[Math.floor(R.range(0.1, 0.6) * p.length)]; if (!q) continue; const len = R.range(0.8, 3.2), c = []; let an2 = Math.atan2(q[2] - C.z, q[0] - C.x), y2 = q[1]; const s2 = R.sign() * R.range(0.01, 0.045); let t = 0; while (t < len) { const rad = domeR(y2) - 0.06; c.push([C.x + Math.cos(an2) * rad, y2, C.z + Math.sin(an2) * rad, q[3] * 0.42 * (1 - 0.7 * t / len)]); an2 += s2 + 0.02 * fbm(t, sd + k, 3, 2); y2 -= 0.15; t += 0.16; } if (c.length > 3) B.tube(c, 6, { lump: 0.2, seed: i * 3 + k }); } }
  // 구멍에서 곧게 늘어진 실뿌리(세노테처럼)
  for (let i = 0; i < 74; i++) { const a = R() * 6.283, q = L.holeR * R.range(0.72, 1.12); const x = C.x + Math.cos(a) * q, z = C.z + Math.sin(a) * q; const len = Math.pow(R(), 1.5) * 6.6 + 0.8; const r0 = R.range(0.004, 0.013); const n = 16, p = []; for (let k = 0; k <= n; k++) { const t = k / n; p.push([x + 0.07 * t * Math.sin(k * 0.7 + i), topY + 0.1 - len * t, z + 0.07 * t * Math.cos(k * 0.6 + i * 1.3), r0 * (1 - 0.7 * t)]); } H.tube(p, 4, { lump: 0, seed: i }); }
  const m = new THREE.Mesh(lighten(B.geometry()), mat(2, [1.0, 0.95, 0.85])); m.name = 'chRoots'; m.renderOrder = 2; grp.add(m); const h = new THREE.Mesh(H.geometry(), mat(2, [0.56, 0.46, 0.33], 1)); h.name = 'chHair'; h.userData.noShadow = true; h.renderOrder = HAIR; grp.add(h);
}
