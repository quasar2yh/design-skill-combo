// 천장 구멍: 미끄러져 열리는 돌뚜껑과 그 너머의 하늘
import * as THREE from 'three';
import { make, sculpt } from '../materials.js';
import { L } from '../layout.js';

export function addOculus(grp, topY) {
  // 뚜껑 밑면에는 태양 무늬 동심원을 새긴다
  const prof = [[0.0005, 0.05], [0.16, 0.05], [0.18, 0.0], [0.24, 0.0], [0.26, 0.05], [0.52, 0.05], [0.54, 0.01], [0.60, 0.01], [0.62, 0.05], [1.08, 0.05], [1.11, 0.0], [1.20, 0.0], [1.23, 0.05], [1.37, 0.04], [1.41, 0.06], [1.42, 0.10], [1.42, 0.34], [1.38, 0.38], [0.0005, 0.38]].map((p) => new THREE.Vector2(...p));
  const g = new THREE.LatheGeometry(prof, 72); const P = g.attributes.position, n = P.count; const nz = new Float32Array(n), bk = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x); if (r > 0.64 && r < 1.06 && P.getY(i) < 0.1) P.setY(i, P.getY(i) + 0.02 * Math.sin(a * 16)); const k = 1 + 0.012 * Math.sin(a * 7 + 1) + 0.008 * Math.sin(a * 19); P.setX(i, x * k); P.setZ(i, z * k); bk.set([70, 200, 90, 215], i * 4); }
  g.computeVertexNormals(); g.setAttribute('aMat', new THREE.BufferAttribute(nz, 1)); g.setAttribute('aBake', new THREE.BufferAttribute(bk, 4, true));
  const m = sculpt(2, 4.4); m.side = THREE.DoubleSide; const lid = new THREE.Mesh(g, m); lid.position.set(L.hole[0], topY + 0.205, L.hole[2]); lid.userData.noShadow = true; lid.renderOrder = 3; grp.add(lid);
  // 나뭇잎 사이로 보이는 하늘
  const sg = new THREE.CircleGeometry(9, 32); sg.rotateX(Math.PI / 2);
  const sky = new THREE.Mesh(sg, make({ zone: 2, depth: false, vs: 'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
    fs: /* glsl */`varying vec3 vP;
      float fringe(float y){ vec2 p=uCam.xz+(vP.xz-uCam.xz)*((y-uCam.y)/(vP.y-uCam.y))-uHole.xz; float a=atan(p.y,p.x)/6.2831853+.5, d=uHole.w+.065-.06*texture2D(tNoise,p*.42).r-.05*texture2D(tNoise,p*1.3).g-length(p), m=smoothstep(-.006,.006,d);
        for(int i=0;i<3;i++){ float c=a*(61.+float(i)*43.), h=fract(sin(floor(c)*12.9898+float(i)*78.2)*43758.5453), f=fract(c)-.5+(h-.5)*d*4.; m*=1.-smoothstep(-.005,.005,(.012+.10*h*h*h)*(1.-abs(f)*3.2)-d); } return m; } // 구멍 테두리에 걸린 흙과 풀의 윤곽
      void main(){ vec2 p=vP.xz-uHole.xz; p+=.05*vec2(sin(uT*.8+p.y*2.),cos(uT*.7+p.x*2.)); float n=texture2D(tNoise,p*.085+.13).r*.55+texture2D(tNoise,p*.24+.52).g*.45; float lf=smoothstep(.43,.50,n); vec3 c=mix(vec3(.045,.085,.022)+vec3(.20,.30,.05)*smoothstep(.30,.48,n),vec3(1.,.94,.80)*2.4,lf); vec2 hq=uCam.xz+(vP.xz-uCam.xz)*((uHole.y-uCam.y)/(vP.y-uCam.y))-uHole.xz; float op=smoothstep(uLid.z-.03,uLid.z+.10,length(hq-uLid.xy))*fringe(uHole.y)*fringe(uHole.y-.25); gl_FragColor=vec4(c*mix(vec3(.030,.024,.015),vec3(1.),smoothstep(.01,.10,-uLid.y))*uBeamI*.11*op,1.); }` /* 뚜껑이 덮은 동안에는 이음새의 바늘구멍 같은 빛만 희미하게 남긴다 */ }));
  sky.position.set(L.hole[0], topY + 2.2, L.hole[2]); sky.userData.noShadow = true; sky.renderOrder = 4; grp.add(sky);
  // 테두리 돌 이음새로 하늘이 새지 않게 위를 덮는 흙
  const rg = new THREE.RingGeometry(L.holeR + 0.24, 9, 48, 1); rg.rotateX(Math.PI / 2); const cap = new THREE.Mesh(rg, new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(.002,.003,.002,1.); }', side: THREE.DoubleSide })); cap.position.set(L.hole[0], topY + 0.235, L.hole[2]); cap.userData.noShadow = true; cap.renderOrder = 4; grp.add(cap);
  // 물속 바닥
  const fg = new THREE.CircleGeometry(8.8, 48); fg.rotateX(-Math.PI / 2); const fn = fg.attributes.position.count; fg.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(fn), 1)); fg.setAttribute('aBake', new THREE.BufferAttribute(new Uint8Array(fn * 4).map((_, i) => [60, 170, 60, 190][i % 4]), 4, true)); const floor = new THREE.Mesh(fg, sculpt(2, 2.2)); floor.position.set(L.cha.x, L.water - 1.05, L.cha.z); floor.userData.noShadow = true; floor.userData.noRefl = true; floor.renderOrder = 4; grp.add(floor);
  return { lid, sky };
}
