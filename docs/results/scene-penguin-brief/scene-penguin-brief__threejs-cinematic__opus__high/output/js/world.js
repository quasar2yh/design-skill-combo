// The ice floe: pastel sky, snow ground with an ice-fishing hole, water, sea, icebergs, clouds, snowfall, lights.
import * as THREE from 'three';
import { toon, part, rng, noise2, lerp, clamp } from './util.js';

export const HOLE = new THREE.Vector3(3.6, 0, 0);
export const HOLE_R = 0.8;
export const WATER_Y = -0.12;
export const SUN_DIR = new THREE.Vector3(-5, 9, 7).normalize();

const SKY_TOP = new THREE.Color('#4f9ff5'), SKY_MID = new THREE.Color('#9fd2ff'), SKY_HOR = new THREE.Color('#fde6ef');
export const FOG_COLOR = new THREE.Color('#e9eefb');

// ground height (world x,z) — flat play area, gentle drifts further out, floe edge drops into the sea
export function groundH(x, z) {
  const dx = x - HOLE.x, dz = z - HOLE.z, r = Math.hypot(dx, dz);
  const far = clamp((r - 6) / 14);
  let h = (noise2(x * 0.09, z * 0.09) - 0.5) * 2.2 * far * far + (noise2(x * 0.5, z * 0.5) - 0.5) * 0.05 * clamp((r - 2.5) / 3);
  h += 0.07 * Math.exp(-((r - 0.9) ** 2) / 0.012);            // little snow lip round the hole
  h += Math.max(0, far) * 0.25;
  const edge = clamp((r - 34) / 3);
  h = lerp(h, -0.9, edge);
  return h;
}

export function createWorld(scene, renderer) {
  const world = { update: () => {} };

  // ---------- sky dome ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: SKY_TOP }, mid: { value: SKY_MID }, hor: { value: SKY_HOR }, sun: { value: SUN_DIR } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 top, mid, hor, sun; varying vec3 vDir;
      void main(){ float y = vDir.y;
        vec3 c = mix(hor, mid, smoothstep(-0.02, 0.16, y)); c = mix(c, top, smoothstep(0.16, 0.75, y));
        c += vec3(1.0,0.85,0.7)*pow(max(dot(normalize(vDir), sun),0.0), 24.0)*0.35;
        gl_FragColor = vec4(c,1.0); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyMat);
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);

  // environment for the glossy ice sheen
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat.clone()));
  const pm = new THREE.PMREMGenerator(renderer);
  const envTex = pm.fromScene(envScene, 0.02).texture;

  // ---------- ground: polar mesh around the hole ----------
  {
    const NR = 80, NA = 144, Rmax = 140;
    const verts = [], cols = [], idx = [];
    const snow = new THREE.Color('#ffffff'), blue = new THREE.Color('#cfe2ff'), c = new THREE.Color();
    for (let i = 0; i <= NR; i++) {
      const r = HOLE_R + (Rmax - HOLE_R) * Math.pow(i / NR, 2.4);
      for (let j = 0; j < NA; j++) {
        const a = (j / NA) * Math.PI * 2;
        const x = HOLE.x + Math.cos(a) * r, z = HOLE.z + Math.sin(a) * r;
        const h = groundH(x, z);
        verts.push(x, h, z);
        const k = clamp(0.5 - h * 0.9 + (noise2(x * 0.7, z * 0.7) - 0.5) * 0.25, 0, 1) * clamp((r - 1.2) / 2.0, 0.3, 1);
        c.copy(snow).lerp(blue, k * 0.55);
        if (h < -0.3) c.lerp(new THREE.Color('#9ec4f0'), clamp((-h - 0.3) * 2));
        cols.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
      const a = i * NA + j, b = i * NA + ((j + 1) % NA), cc = (i + 1) * NA + j, d = (i + 1) * NA + ((j + 1) % NA);
      idx.push(a, b, cc, b, d, cc);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    ground.receiveShadow = true;
    scene.add(ground);
  }

  // hole wall + water
  {
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(HOLE_R, HOLE_R * 0.92, 0.9, 64, 1, true),
      toon('#8fd0f5', { side: THREE.BackSide }));
    wall.position.set(HOLE.x, 0.035 - 0.45, HOLE.z); wall.receiveShadow = true; scene.add(wall);
  }
  const waterMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSplash: { value: [new THREE.Vector4(0, 0, -99, 0), new THREE.Vector4(0, 0, -99, 0), new THREE.Vector4(0, 0, -99, 0)] },
      uBob: { value: new THREE.Vector3(0, 0, 0) },
    },
    vertexShader: `varying vec2 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uTime; uniform vec4 uSplash[3]; uniform vec3 uBob; varying vec2 vP;
      void main(){
        vec2 c = vec2(${HOLE.x.toFixed(2)}, ${HOLE.z.toFixed(2)});
        float d = length(vP - c) / ${HOLE_R.toFixed(2)};
        vec3 deep = vec3(0.06,0.27,0.62), shallow = vec3(0.20,0.56,0.90);
        vec3 col = mix(deep, shallow, smoothstep(0.15, 0.95, d));
        float w = 0.0;
        for (int i=0;i<3;i++){ float tau = uTime - uSplash[i].z; if (tau > 0.0 && tau < 3.0){
          float dd = length(vP - uSplash[i].xy); float rr = 0.08 + tau*0.75;
          w += uSplash[i].w * exp(-pow((dd-rr)*14.0,2.0)) * exp(-tau*1.1);
          w += uSplash[i].w * 0.6 * exp(-pow((dd-rr*0.55)*16.0,2.0)) * exp(-tau*1.6); } }
        if (uBob.z > 0.0){ float dd = length(vP - uBob.xy); float ph = fract(uTime*0.9);
          w += uBob.z * 0.55 * exp(-pow((dd - 0.36 - ph*0.5)*16.0,2.0)) * (1.0-ph); }
        // lazy idle ripples + glints
        float idle = sin(d*26.0 - uTime*2.2 + sin(vP.x*3.0)*1.5);
        col += vec3(0.10,0.16,0.20) * smoothstep(0.82, 1.0, idle) * 0.6;
        col = mix(col, vec3(0.92,0.97,1.0), clamp(w,0.0,1.0)*0.85);
        col = mix(col, vec3(0.88,0.96,1.0), smoothstep(0.86, 0.97, d)*0.7);   // foam at the ice edge
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const water = new THREE.Mesh(new THREE.CircleGeometry(HOLE_R, 64).rotateX(-Math.PI / 2), waterMat);
  water.position.set(HOLE.x, WATER_Y, HOLE.z); scene.add(water);
  world.waterMat = waterMat;

  // glossy slippery ice patch the penguin slides on
  {
    const g = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2);
    const m = new THREE.MeshStandardMaterial({ color: '#bfe6ff', roughness: 0.12, metalness: 0, envMap: envTex, envMapIntensity: 1.1,
      transparent: true, opacity: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const ice = new THREE.Mesh(g, m); ice.scale.set(1.55, 1, 0.62); ice.position.set(1.15, 0.012, 0.05); ice.receiveShadow = true;
    scene.add(ice);
    // a few streak cracks on the ice
    const lm = new THREE.MeshBasicMaterial({ color: '#e9f8ff', transparent: true, opacity: 0.9 });
    const r = rng(7);
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + r() * 0.6, 0.025).rotateX(-Math.PI / 2), lm);
      s.position.set(0.0 + r() * 2.4, 0.016, -0.35 + r() * 0.7); s.rotation.y = (r() - 0.5) * 0.5; scene.add(s);
    }
  }

  // ice chunks round the rim + a floating one
  {
    const r = rng(11);
    const mat = toon('#e4f5ff');
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + r() * 0.25;
      if (Math.abs(((a - Math.PI + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.55) continue;   // gap where the penguin slides in
      const s = 0.07 + r() * 0.09;
      const m = part(new THREE.IcosahedronGeometry(1, 0), mat);
      m.scale.set(s * (1 + r()), s, s * (1 + r() * 0.6));
      const rr = HOLE_R + 0.06 + r() * 0.08;
      m.position.set(HOLE.x + Math.cos(a) * rr, 0.06, HOLE.z + Math.sin(a) * rr);
      m.rotation.set(r(), r() * 3, r());
      scene.add(m);
    }
    const chunk = part(new THREE.IcosahedronGeometry(1, 0), mat);
    chunk.scale.set(0.16, 0.06, 0.12); scene.add(chunk);
    world.chunk = chunk;
  }

  // sea beyond the floe
  {
    const sea = new THREE.Mesh(new THREE.CircleGeometry(600, 64).rotateX(-Math.PI / 2), toon('#3d86d8'));
    sea.position.set(HOLE.x, -0.45, HOLE.z); scene.add(sea);
  }

  // icebergs on the horizon
  {
    const r = rng(23);
    const mat = toon('#f4fbff');
    const spots = [[-70, -95, 16], [-25, -120, 22], [30, -105, 14], [80, -120, 26], [125, -60, 18], [-120, -45, 20], [10, -160, 30], [-60, -150, 18]];
    for (const [x, z, s] of spots) {
      const grp = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const g = new THREE.IcosahedronGeometry(1, 1);
        const p = g.attributes.position;
        const kseed = r() * 100;
        for (let i = 0; i < p.count; i++) {      // displacement hashed from the position → shared corners stay welded
          const x0 = p.getX(i), y = p.getY(i), z0 = p.getZ(i);
          const hsh = (a) => { const s = Math.sin(x0 * 12.9898 + y * 78.233 + z0 * 37.719 + kseed + a) * 43758.5453; return s - Math.floor(s); };
          p.setXYZ(i, x0 * (0.85 + hsh(1) * 0.3), y > -0.2 ? y * (0.75 + hsh(2) * 0.5) : -0.2, z0 * (0.85 + hsh(3) * 0.3));
        }
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, mat);
        const ss = s * (k === 0 ? 1 : 0.5 + r() * 0.3);
        m.scale.set(ss * (1.2 + r() * 0.6), ss * (0.35 + r() * 0.3), ss);
        m.position.set((k - 1) * s * 0.9 * r(), -0.4, (r() - 0.5) * s * 0.6);
        grp.add(m);
      }
      grp.position.set(HOLE.x + x, 0, HOLE.z + z);
      scene.add(grp);
    }
  }

  // puffy clouds
  const clouds = [];
  {
    const r = rng(5);
    const mat = toon('#ffffff', { fog: false, emissive: '#7d8aa3' });
    for (let i = 0; i < 9; i++) {
      const grp = new THREE.Group();
      const n = 4 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat);
        const s = 5 + r() * 5;
        m.scale.set(s, s * 0.8, s * 0.8);
        m.position.set((k - n / 2) * 6 + r() * 3, r() * 3 + (k % 2) * 2, r() * 3);
        grp.add(m);
      }
      const a = -Math.PI * 0.95 + (i / 9) * Math.PI * 0.9 + r() * 0.1;
      const dist = 210 + r() * 80;
      grp.position.set(HOLE.x + Math.cos(a) * dist, 38 + r() * 45, HOLE.z + Math.sin(a) * dist);
      grp.lookAt(HOLE.x, grp.position.y, HOLE.z);
      grp.userData.x0 = grp.position.x;
      scene.add(grp); clouds.push(grp);
    }
  }

  // snowfall (pure function of time)
  {
    const N = 900, r = rng(99);
    const base = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) { base[i * 3] = -9 + r() * 18; base[i * 3 + 1] = r() * 7; base[i * 3 + 2] = -9 + r() * 15; seed[i] = r(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(base, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uScale: { value: 500 } },
      vertexShader: `attribute float seed; uniform float uTime, uScale; varying float vA;
        void main(){ vec3 p = position;
          float sp = 0.35 + seed*0.35;
          p.y = mod(p.y - uTime*sp, 7.0) - 0.2;
          p.x += 1.6 + sin(uTime*(0.6+seed) + seed*40.0)*0.35;
          p.z += cos(uTime*(0.5+seed*0.7) + seed*17.0)*0.25;
          vec4 mv = modelViewMatrix*vec4(p,1.0);
          float dist = -mv.z;
          gl_PointSize = clamp((0.035 + seed*0.03) * uScale / dist, 1.0, 26.0);
          vA = smoothstep(0.6, 1.6, dist) * (1.0 - smoothstep(14.0, 22.0, dist)) * smoothstep(-0.2, 0.2, p.y);
          gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying float vA; void main(){ vec2 q = gl_PointCoord-0.5; float d = length(q);
        float a = smoothstep(0.5, 0.22, d) * vA * 0.95; if (a < 0.01) discard; gl_FragColor = vec4(vec3(1.0)*1.25, a); }`,
    });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
    world.snowMat = m;
  }

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight('#cfe6ff', '#ffffff', 1.35));
  const sun = new THREE.DirectionalLight('#fff1dc', 2.5);
  sun.position.copy(SUN_DIR).multiplyScalar(20).add(new THREE.Vector3(-0.5, 0, 0));
  sun.target.position.set(-0.5, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 45 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight('#cfe4ff', 1.1); rim.position.set(4, 4, -7); scene.add(rim);

  scene.fog = new THREE.Fog(FOG_COLOR, 40, 260);
  scene.background = SKY_HOR.clone();

  world.update = (t, viewH) => {
    waterMat.uniforms.uTime.value = t;
    world.snowMat.uniforms.uTime.value = t;
    world.snowMat.uniforms.uScale.value = viewH;
    for (const c of clouds) c.position.x = c.userData.x0 + t * 0.6;
    world.chunk.position.set(HOLE.x + 0.36 + Math.sin(t * 0.7) * 0.04, WATER_Y + 0.015 + Math.sin(t * 2.1) * 0.012, HOLE.z - 0.42);
    world.chunk.rotation.set(Math.sin(t * 1.7) * 0.08, t * 0.25, Math.cos(t * 1.3) * 0.08);
  };
  return world;
}
