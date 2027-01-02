// 부조 높이맵을 로드할 때 GPU에서 굽는다: 도상(캔버스) + 벽돌 이음새 + 균열 + 풍화 -> 노멀·높이·틈새
import * as THREE from 'three';
import { pass, blit, rt, U, rng } from './core.js';
import { heightArt, sun, figure, serpent, bird, glyph, poly, canvas, smooth } from './art.js';

const NZ = /* glsl */`
uniform sampler2D uNoise,uStN,uStM,uArt; uniform vec2 uSize;
float sat(float x){return clamp(x,0.,1.);} float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float J(float d,float w){return exp(-d*d/(w*w));}
float box(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
float roll(float x,float c,float w){float t=(x-c)/w;return abs(t)<1.?sqrt(1.-t*t):0.;}`;

function bake(renderer, { px, size, hmax, art, frag, name, aniso = 8 }) {
  const [W, H] = px, hT = rt(W, H, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const tArt = new THREE.DataTexture(art.data, art.w, art.h, THREE.RGBAFormat); tArt.minFilter = tArt.magFilter = THREE.LinearFilter; tArt.wrapS = THREE.RepeatWrapping; tArt.flipY = false; tArt.needsUpdate = true;
  const u = { uNoise: U.uNoise, uStN: U.uStN, uStM: U.uStM, uArt: { value: tArt }, uSize: { value: new THREE.Vector2(...size) } };
  const m1 = pass(NZ + frag + `void main(){ o0=vec4(height(vUv*uSize),0.,0.,1.); }`, u);
  blit(renderer, m1, hT);
  const out = rt(W, H, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: aniso });
  const m2 = pass(/* glsl */`uniform sampler2D tH; uniform vec2 uPx; uniform float uHmax;
    float H(ivec2 p){ ivec2 s=textureSize(tH,0); p.x=((p.x%s.x)+s.x)%s.x; p.y=clamp(p.y,0,s.y-1); return texelFetch(tH,p,0).r; }
    void main(){ ivec2 p=ivec2(gl_FragCoord.xy); float h=H(p);
      vec2 g=vec2(H(p+ivec2(1,0))-H(p-ivec2(1,0)),H(p+ivec2(0,1))-H(p-ivec2(0,1)))/(2.*uPx);
      vec3 n=normalize(vec3(-g,1.));
      float oc=0.,cv=0.; for(int r=0;r<4;r++){ float R=r==0?3.:r==1?8.:r==2?20.:46.; float a0=float(r)*.4; for(int i=0;i<8;i++){ float a=a0+float(i)*.7853982; float d=H(p+ivec2(vec2(cos(a),sin(a))*R))-h; float m=R*uPx.x; oc+=clamp(d/m,0.,1.2)*(r==3?.7:1.); cv+=clamp(-d/m,0.,.8)*(r<2?1.:0.); } }
      float ao=exp(-oc*.17)*.78+min(cv*.045,.22);
      o0=vec4(n.xy*.5+.5,clamp(h/uHmax,0.,1.),ao); }`, { tH: { value: hT.texture }, uPx: { value: new THREE.Vector2(size[0] / W, size[1] / H) }, uHmax: { value: hmax } });
  blit(renderer, m2, out); renderer.setRenderTarget(null);
  hT.dispose(); m1.dispose(); m2.dispose(); tArt.dispose();
  return { tex: out.texture, size, hmax, px, name };
}

// ---- corridor wall, 4.0 x 2.45 m, period 4.0 m. Pilasters (and torches) at u = 0 and 2.0 -----------------
export const WALL = { size: [4.0, 2.45], hmax: 0.26 };
export function bakeWall(renderer, q = 1) {
  const W = 1024, k = W / 4.0, H = Math.round(2.45 * k);
  const art = heightArt(W, H, p => { // the array is bottom-up for GL, so draw with y up from row 0
    const at = (x, y, s, fn, flip = 1) => p.at(x * k, y * k, s * k, flip, fn);
    p.each(c => { c.save(); c.translate(0, 0); });
    const up = (x, y, s, fn) => { p.each(c => { c.save(); c.translate(x * k, y * k); c.scale(s * k, s * k); }); fn(); p.each(c => c.restore()); };
    up(0.64, 0.60, 1.0, () => figure(p, { offer: 'bowl', seed: 2 })); up(1.30, 0.60, 1.0, () => figure(p, { offer: 'disc', seed: 4 }));
    up(2.62, 0.60, 1.0, () => figure(p, { offer: 'staff', seed: 7 })); up(3.28, 1.24, 0.47, () => sun(p, { rays: 12, seed: 9 }));
    const r = rng(21); for (let i = 0; i < 16; i++) up(0.125 + i * 0.25, 2.20, 0.215, () => glyph(p, r));
    // stepped fret on the plinth
    for (let i = 0; i < 10; i++) up(i * 0.40 + 0.20, 0.21, 0.18, () => p.shape(poly([[-0.9, -0.8], [0.9, -0.8], [0.9, 0.8], [-0.15, 0.8], [-0.15, 0.1], [0.3, 0.1], [0.3, 0.45], [0.58, 0.45], [0.58, -0.35], [-0.5, -0.35], [-0.5, 0.2], [-0.9, 0.2]]), 'sign', 0));
    // pilasters: a mask above, chevrons below the torch
    for (const x of [0, 2.0, 4.0]) { up(x, 1.40, 0.17, () => { p.dot(0, 0, 0.95, 'ring', 0.08); p.dot(0, 0, 0.62, 'sign', 0.08); p.dot(0, 0, 0.3, 'gem', 0.08); }); for (let j = 0; j < 4; j++) up(x, 1.14 - j * 0.15, 0.17, () => p.shape(poly([[-0.9, 0.25], [0, -0.35], [0.9, 0.25], [0.9, 0.62], [0, 0.02], [-0.9, 0.62]]), 'sign', 0.05)); }
    p.each(c => c.restore());
  }, 9);
  return bake(renderer, { px: [2048 * q, Math.round(2048 * q * 2.45 / 4.0)], size: WALL.size, hmax: WALL.hmax, art, name: 'wall', frag: /* glsl */`
    float height(vec2 p){
      vec2 t=p/4.0; vec4 nb=texture(uNoise,t), nm=texture(uNoise,t*3.), nf=texture(uNoise,t*9.+.37);
      vec2 q=p+(vec2(nb.r,nb.g)-.5)*.016+(vec2(nf.g,nf.r)-.5)*.008; float y=q.y;
      float bite=smoothstep(.60,.84,nm.r*.62+nf.g*.38)*.045;                                     // pieces missing from the edges
      float du=abs(mod(q.x+1.,2.)-1.)+bite*.8, e=.006;
      float art=texture(uArt,vec2(p.x,p.y+.0)/uSize).r;
      float worn=smoothstep(.60,.82,nb.g*.55+nm.r*.45);                                       // whole patches rubbed away
      art*=1.-worn*.75;
      float pil=1.-smoothstep(.20,.214,du);
      float H=.078;
      float pan=box(y,.565,1.905,.006)*smoothstep(.262,.272,du);
      H=mix(H,.100,box(y,.535,1.935,.008)*smoothstep(.236,.25,du));                            // frame
      H=mix(H,.046+art*.052,pan);
      H=mix(H,.206+art*.022*step(du,.19),pil);                                                  // pilaster
      H=max(H,mix(.0,.232,box(y,1.83,1.96,.006)*(1.-smoothstep(.235,.25,du))));                 // its capital
      float pl=1.-smoothstep(.405,.418,y); H=mix(H,.140+art*.014+pil*.085,pl);                  // plinth
      H=max(H,(.10+.075*roll(y,.462,.048)+pil*.07)*step(.41,y)*step(y,.52));                    // torus moulding
      H=max(H,(.085+.07*roll(y,2.005,.045)+pil*.07)*step(1.955,y)*step(y,2.055));
      float fr=box(y,2.06,2.335,.005); H=mix(H,.088+art*.040+pil*.10,fr);                       // frieze
      H=mix(H,.205+pil*.04,smoothstep(2.338,2.35,y));                                           // cornice
      // the relief runs across big blocks: joints with broken lips
      float c=y<.215?0.:y<.418?1.:y<.95?2.:y<1.45?3.:y<1.945?4.:y<2.345?5.:6.;
      float hj=min(min(min(abs(y-.215),abs(y-.418)),min(abs(y-.95),abs(y-1.45))),min(abs(y-1.945),abs(y-2.345)));
      float L=c<2.?.80:.6667, n=floor(4.0/L+.5), vj=9.; float off=h1(c+3.)*L;
      for(int i=-1;i<=1;i++){ float id=floor((q.x-off)/L)+float(i); float xj=off+id*L+(h1(mod(id,n)*7.3+c*13.7)-.5)*.24; vj=min(vj,abs(q.x-xj)); }
      float chip=.45+1.9*smoothstep(.45,.95,nm.g); float d=min(hj,vj);
      float bid=mod(floor((q.x-off)/L),n)+c*17.;
      H+=(h1(bid*3.1)-.5)*.014;                                                                 // blocks sit a little proud or sunk
      H-=J(d,.0055)*.060+J(d,.013*chip)*.022+J(d,.034*chip)*.007;
      // knocked-out corners
      float kn=smoothstep(.66,.80,nm.r*.6+nf.g*.4)*smoothstep(.16,.02,d); H-=kn*.035;
      // long cracks + pits + grain
      float ck=texture(uStM,t*2.+.21).b; H-=(1.-smoothstep(.03,.16,ck))*.016;
      float pit=texture(uNoise,t*6.).b; H-=smoothstep(.26,.06,pit)*.012*smoothstep(.45,.7,nb.r);
      H+=(nf.r-.5)*.010+(nm.r-.5)*.012+(texture(uStN,t*4.).b-.5)*.007+(texture(uStN,t*11.).b-.5)*.0022;
      return max(H,0.);
    }` });
}

// ---- the great door, both leaves, 2.16 x 2.62 m -----------------------------------------------------------
export const DOOR = { size: [2.16, 2.62], hmax: 0.16 };
export function bakeDoor(renderer) {
  const W = 1024, k = W / 2.16, H = Math.round(2.62 * k);
  const art = heightArt(W, H, p => {
    const up = (x, y, s, fn, f = 1, rot = 0) => { p.each(c => { c.save(); c.translate(x * k, y * k); c.rotate(rot); c.scale(s * k * f, s * k); }); fn(); p.each(c => c.restore()); };
    up(1.08, 1.45, 0.80, () => sun(p, { rays: 16, seed: 5 }));
    for (const f of [-1, 1]) {
      up(1.08 + f * 0.56, 0.30, 0.40, () => { p.lw = 0.022; serpent(p, [[-0.75, 0.25], [-0.45, 0.72], [-0.1, 0.30], [0.25, 0.22], [0.55, 0.62], [0.72, 0.92]].map(q => [q[0], q[1]]), 0.17); p.lw = 0.016; }, -f);
      up(1.08 + f * 0.79, 2.30, 0.17, () => bird(p), f);
    }
    const r = rng(33);
    for (let i = 0; i < 10; i++) up(0.075 + (i + 0.5) * 0.201, 0.095, 0.155, () => glyph(p, r));
    for (let i = 0; i < 10; i++) up(0.075 + (i + 0.5) * 0.201, 2.525, 0.155, () => glyph(p, r));
    for (let j = 0; j < 11; j++) for (const x of [0.095, 2.065]) up(x, 0.27 + j * 0.208, 0.155, () => glyph(p, r));
  }, 13);
  return bake(renderer, { px: [1280, Math.round(1280 * 2.62 / 2.16)], size: DOOR.size, hmax: DOOR.hmax, art, name: 'door', frag: /* glsl */`
    float height(vec2 p){
      vec2 t=p/2.16; vec4 nb=texture(uNoise,t*.5+.2), nm=texture(uNoise,t*1.7), nf=texture(uNoise,t*5.3+.37);
      float art=texture(uArt,p/uSize).r; float worn=smoothstep(.66,.86,nb.r*.5+nm.g*.5); art*=1.-worn*.65;
      vec2 c=vec2(abs(p.x-1.08),p.y); float inx=min(c.x<1.5?1.08-c.x:0.,min(p.y,2.62-p.y));
      float H=.062; H=mix(H,.082,1.-smoothstep(.165,.18,inx));                    // glyph border
      H+=.022*box(inx,.168,.196,.005);                                             // bead between border and field
      H+=art*.066;
      float seam=c.x; H-=J(seam,.006)*.10+J(seam,.018)*.030;                       // where the leaves meet
      H-=(1.-smoothstep(0.,.016,inx))*.03;
      float ck=texture(uStM,t*.9+.55).b; H-=(1.-smoothstep(.02,.13,ck))*.020;
      H-=smoothstep(.24,.05,texture(uNoise,t*3.).b)*.012*smoothstep(.5,.75,nm.r);
      H+=(nf.r-.5)*.007+(nm.r-.5)*.012+(texture(uStN,t*2.).b-.5)*.007+(texture(uStN,t*6.).b-.5)*.002;
      return max(H,0.);
    }` });
}

// ---- hall wall, one bay 36 degrees wide: arched niche panel between block courses -------------------------
export const HWALL = { size: [5.65, 5.9], hmax: 0.34 };
export function bakeHallWall(renderer) {
  const W = 1024, k = W / 5.65, H = Math.round(5.9 * k);
  const art = heightArt(W, H, p => {
    const up = (x, y, s, fn, f = 1) => { p.each(c => { c.save(); c.translate(x * k, y * k); c.scale(s * k * f, s * k); }); fn(); p.each(c => c.restore()); };
    up(2.45, 0.95, 2.15, () => figure(p, { offer: 'staff', seed: 3, plumes: 8 }));
    const r = rng(8); for (let i = 0; i < 14; i++) up((i + 0.5) * 5.65 / 14, 4.28, 0.35, () => glyph(p, r));
    for (let j = 0; j < 7; j++) for (const x of [1.02, 4.63]) up(x, 1.05 + j * 0.39, 0.30, () => glyph(p, r));
  }, 8);
  return bake(renderer, { px: [1536, Math.round(1536 * 5.9 / 5.65)], size: HWALL.size, hmax: HWALL.hmax, art, name: 'hall', frag: /* glsl */`
    float height(vec2 p){
      vec2 t=p/5.65; vec4 nb=texture(uNoise,t), nm=texture(uNoise,t*3.), nf=texture(uNoise,t*9.+.37);
      vec2 q=p+(vec2(nb.r,nb.g)-.5)*.05+(vec2(nm.g,nm.r)-.5)*.02; float y=q.y, x=q.x-2.825;
      float art=texture(uArt,p/uSize).r*(1.-.7*smoothstep(.62,.84,nb.g*.55+nm.r*.45));
      float H=.15;
      float arch=max(abs(x)-1.45,(y-2.55)>0.?length(vec2(x,max(y-2.55,0.)))-1.45:-1.); arch=max(arch,.78-y);
      H=mix(H,.20+art*.05,1.-smoothstep(.34,.36,arch));
      H=mix(H,.055+art*.075,1.-smoothstep(-.01,.012,arch));
      H=mix(H,.24,1.-smoothstep(.50,.515,y)); H=max(H,(.13+.13*roll(y,.60,.085))*step(.5,y)*step(y,.69));
      H=mix(H,.17+art*.07,box(y,4.05,4.52,.008)); H=max(H,(.14+.12*roll(y,4.62,.085))*step(4.5,y)*step(y,4.72)); H=max(H,(.14+.09*roll(y,3.98,.06))*step(3.9,y)*step(y,4.05));
      float ch=.46, c=floor(y/ch), fy=y-c*ch, hj=min(fy,ch-fy), L=.942, n=6., vj=9., off=h1(c+5.)*L;
      for(int i=-1;i<=1;i++){ float id=floor((q.x-off)/L)+float(i); float xj=off+id*L+(h1(mod(id,n)*5.3+c*11.7)-.5)*.34; vj=min(vj,abs(q.x-xj)); }
      float d=min(hj,vj), chip=.5+2.*smoothstep(.45,.95,nm.g); float bid=mod(floor((q.x-off)/L),n)+c*17.;
      H+=(h1(bid*3.1)-.5)*.035; H-=J(d,.008)*.085+J(d,.019*chip)*.030+J(d,.05*chip)*.010;
      H-=smoothstep(.68,.80,nm.r*.6+nf.g*.4)*smoothstep(.24,.03,d)*.055;
      float ck=texture(uStM,t*2.+.3).b; H-=(1.-smoothstep(.03,.15,ck))*.022;
      H+=(nf.r-.5)*.014+(nm.r-.5)*.022+(texture(uStN,t*5.).b-.5)*.010;
      return max(H,0.);
    }` });
}

// ---- gobo: two layers of leaf holes (R small leaves, G big gaps). White = light gets through --------------
export function makeGobo(renderer) {
  const N = 512, r = rng(77), [c, x] = canvas(N, N);
  const leaf = (X, Y, s, a) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * 0.42, s, 0); x.quadraticCurveTo(0, s * 0.42, -s, 0); x.fill(); x.restore(); };
  const layer = (n, s0, s1) => { x.globalCompositeOperation = 'source-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.fillStyle = '#000'; for (let i = 0; i < n; i++) { const X = r() * N, Y = r() * N, s = s0 + r() * (s1 - s0), a = r() * 6.28; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) if (X + dx > -s && X + dx < N + s && Y + dy > -s && Y + dy < N + s) leaf(X + dx, Y + dy, s, a); } return x.getImageData(0, 0, N, N).data; };
  const A = layer(360, 16, 50), B = layer(62, 50, 120), d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { d[i * 4] = A[i * 4]; d[i * 4 + 1] = B[i * 4]; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// ---- outline of the broken hole in the dome: ragged edge, roots and leaves hanging into it ----------------
export function makeShaftMask() {
  const N = 256, r = rng(5), [c, x] = canvas(N, N); x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
  const pts = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, R = N * 0.33 * (0.82 + 0.32 * r()); pts.push([N / 2 + Math.cos(a) * R, N / 2 + Math.sin(a) * R]); }
  x.fillStyle = '#fff'; x.fill(smooth(pts)); x.strokeStyle = '#000'; x.lineCap = 'round';
  for (let i = 0; i < 15; i++) { const a = r() * 6.28, b = a + 1.2 + r() * 2.4, R = N * 0.42; x.lineWidth = 1.5 + r() * 5; x.beginPath(); x.moveTo(N / 2 + Math.cos(a) * R, N / 2 + Math.sin(a) * R); x.quadraticCurveTo(N / 2 + (r() - 0.5) * 90, N / 2 + (r() - 0.5) * 90, N / 2 + Math.cos(b) * R, N / 2 + Math.sin(b) * R); x.stroke(); }
  x.fillStyle = '#000'; for (let i = 0; i < 46; i++) { const a = r() * 6.28, R = N * (0.20 + 0.16 * r()); x.save(); x.translate(N / 2 + Math.cos(a) * R, N / 2 + Math.sin(a) * R); x.rotate(r() * 6.28); x.beginPath(); x.ellipse(0, 0, 9 + r() * 8, 4 + r() * 3, 0, 0, 6.3); x.fill(); x.restore(); }
  const [c2, y] = canvas(N, N); y.filter = 'blur(2.2px)'; y.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(c2); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

// ---- the golden sun: same drawing as on the door, but the face is sculpted like a real mask ----------------
export const MASK = { R: 0.235, size: [0.34, 0.34], hmax: 0.092 };            // R = tip of the rays; the plate covers r < 0.70 R
export function bakeMask(renderer) {
  const W = 1024, k = W / 0.34, art = heightArt(W, W, p => { p.each(c => { c.save(); c.translate(W / 2, W / 2); c.scale(MASK.R * k, MASK.R * k); }); sun(p, { rays: 16, seed: 5 }); p.each(c => c.restore()); }, 6);
  return bake(renderer, { px: [1400, 1400], size: MASK.size, hmax: MASK.hmax, art, name: 'mask', frag: /* glsl */`
    float g(vec2 q, vec2 c, vec2 r){ vec2 d=(q-c)/r; return exp(-dot(d,d)); }
    float face(vec2 q){                                                       // q: radius of the face = 1
      float x=abs(q.x), y=q.y, r2=dot(q,q);
      float h=.40*pow(max(0.,1.-r2*.985),.40)+.05*g(q,vec2(0.,.45),vec2(.60,.26));
      vec2 e=vec2(x-.385,y-.055); h-=.150*exp(-pow(e.x/.27,2.)-pow(e.y/.150,2.));                     // sockets
      float bx=clamp((x-.07)/.68,0.,1.), yb=.165+.185*sin(bx*2.75+.12)-.02*bx, bw=mix(.056,.030,bx);
      h+=.090*exp(-pow((y-yb)/bw,2.))*smoothstep(.0,.10,x)*(1.-smoothstep(.70,.82,x));                // brow
      float al=1.-pow(abs(e.x)/.240,2.), up=.100*al, lo=-.080*al, ins=min(up-e.y,e.y-lo);
      h+=.118*sqrt(max(0.,1.-pow(e.x/.28,2.)-pow(e.y/.21,2.)))*smoothstep(-.006,.010,ins);            // eyeball
      h+=(e.y>.02?.052:.034)*exp(-pow((ins+.022)/.018,2.))*smoothstep(-.35,.05,al);                   // lids
      float ir=length(e-vec2(-.010,.016)); h-=.014*J(ir-.108,.010)*step(0.,ins);
      float t=clamp((.24-y)/.54,0.,1.), nw=mix(.060,.100,smoothstep(.2,1.,t)), nh=mix(.040,.310,pow(t,1.2))*smoothstep(-.365,-.285,y)*smoothstep(.36,.16,y);
      h+=nh/(1.+pow(x/nw,2.6));                                                                        // nose
      h+=.120*g(vec2(x,y),vec2(.118,-.275),vec2(.060,.066)); h-=.060*g(vec2(x,y),vec2(.060,-.350),vec2(.034,.022));
      h+=.085*g(vec2(x,y),vec2(.52,-.20),vec2(.25,.22));                                               // cheekbones
      h-=.035*exp(-pow((x-.20-.55*(-.24-y))/.035,2.))*smoothstep(-.60,-.40,y)*smoothstep(-.20,-.30,y); // fold beside the mouth
      h+=.060*g(q,vec2(0.,-.56),vec2(.40,.20)); h-=.022*g(q,vec2(0.,-.405),vec2(.035,.045));
      float my=-.560+.22*x*x, kk=1.-pow(x/.335,2.); if(kk>0.){ float uu=(y-my)/(.118*kk*(1.-.26*exp(-pow(x/.055,2.)))), ll=(my-y)/(.135*kk); if(uu>0.&&uu<1.) h+=.088*sin(3.14159*pow(uu,.75))*sqrt(kk); if(ll>0.&&ll<1.) h+=.104*sin(3.14159*pow(ll,.80))*sqrt(kk); }
      h-=.055*exp(-pow((y-my)/.015,2.))*smoothstep(-.20,.25,kk);
      h+=.090*g(q,vec2(0.,-.835),vec2(.20,.105)); h-=.030*g(q,vec2(0.,-.725),vec2(.16,.030));
      vec2 c=vec2(x-.640,y+.335); float cr=length(c); h+=.030*smoothstep(.108,.094,cr)-.030*J(cr-.066,.012)-.02*smoothstep(.030,.022,cr);   // discs on the cheeks
      float dy=y-(.520+.10*(1.-x*x*2.)); h+=.042*box(dy,-.050,.050,.006)*smoothstep(.72,.66,x); float ba=fract(x*9.5+.5)-.5; h+=.030*sqrt(max(0.,1.-pow(ba/.42,2.)-pow(dy/.036,2.)))*smoothstep(.70,.64,x)*smoothstep(.13,.16,x);   // diadem
      return h; }
    float height(vec2 p){
      vec2 q=(p-.17)/.235; float r=length(q), a=texture(uArt,p/uSize).r; vec4 nb=texture(uNoise,p*3.1), nm=texture(uNoise,p*9.);
      float H=.0042+.0058*smoothstep(.705,.785,a)*box(r,.474,.630,.003)+.0006*a;                            // band with signs
      H=max(H,(.0062+.0085*roll(r,.4490,.0175)));  H=max(H,.0055+.0070*roll(r,.6445,.0085)); H=max(H,.0055+.0060*roll(r,.6945,.0075));   // cords and rims
      H=mix(H,.0050,box(r,.655,.685,.002));
      float fr=r/.432; if(fr<1.) H=max(H,.0060+.1010*max(face(q/.432),0.)*smoothstep(1.,.985,fr));
      H+=((nb.r-.5)*.0011+(nm.g-.5)*.00050)*(1.-.4*smoothstep(.4,.5,r));     // beaten by hand
      H-=.0007*smoothstep(.70,.86,nm.b*.15+nb.g*.85)*step(r,.43);
      return max(H*smoothstep(.708,.700,r),0.); }` });
}
