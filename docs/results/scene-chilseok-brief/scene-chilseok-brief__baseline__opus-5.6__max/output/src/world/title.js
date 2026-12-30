// 하늘에 쓴 화제(畫題) '칠월칠석'과 낙관. 송명체(Song Myung, OFL)를 금니처럼 올린다
import { Mesh, PlaneGeometry, ShaderMaterial, CustomBlending, SrcAlphaFactor, OneMinusSrcAlphaFactor } from 'three';
import f2 from '@fontsource/song-myung/files/song-myung-korean-400-normal-2.woff2';
import f3 from '@fontsource/song-myung/files/song-myung-korean-400-normal-3.woff2';
import f4 from '@fontsource/song-myung/files/song-myung-korean-400-normal-4.woff2';
import f5 from '@fontsource/song-myung/files/song-myung-korean-400-normal-5.woff2';
import f8 from '@fontsource/song-myung/files/song-myung-korean-400-normal-8.woff2';
import { U } from '../core/paint.js';
import { makeCanvas, canvasTexture } from '../core/textures.js';
import { rng } from '../core/util.js';

const FACES = [[f2, 'U+C6B0'], [f3, 'U+C6D4, U+C9C1'], [f4, 'U+C11D'], [f5, 'U+ACAC, U+B140'], [f8, 'U+CE60']];

/** pitch: 첫 화면 카메라가 올려다보는 각도. x, y, h: 그 화면에서의 자리와 반높이(탄젠트 단위) */
export async function createTitle({ pitch, x: px, y: py, h: ph }) {
  // 글꼴을 막아 둔 브라우저라도 장면은 이어 간다
  await Promise.allSettled(FACES.map(async ([src, range]) => {
    const f = new FontFace('Song Myung', `url(${src}) format("woff2")`, { unicodeRange: range });
    document.fonts.add(await f.load());
  }));
  const W = 512, H = 1536;
  const [c, x] = makeCanvas(W, H);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const F = (px) => `${px}px "Song Myung", "Nanum Myeongjo", AppleMyungjo, Batang, serif`;
  // R: 글씨, G: 낙관 바탕, B: 낙관 글자
  x.fillStyle = '#f00'; x.font = F(290);
  [...'칠월칠석'].forEach((ch, i) => x.fillText(ch, W * 0.56, 165 + i * 292 + (i > 1 ? 26 : 0)));
  // 낙관: 두 이름을 새긴 붉은 도장
  const s = 178, sx = W * 0.56 - s / 2, sy = H - 226;
  x.fillStyle = '#0f0';
  const r = rng(12);
  x.beginPath();
  const edge = (n, f) => { for (let i = 0; i <= n; i++) { const [a, b] = f(i / n); x.lineTo(sx + a * s + r.range(-2.4, 2.4), sy + b * s + r.range(-2.4, 2.4)); } };
  edge(14, (t) => [0.05 + 0.90 * t, 0]); edge(14, (t) => [1, 0.05 + 0.90 * t]); edge(14, (t) => [0.95 - 0.90 * t, 1]); edge(14, (t) => [0, 0.95 - 0.90 * t]);
  x.closePath(); x.fill();
  x.globalCompositeOperation = 'lighter';
  x.fillStyle = '#00f'; x.font = F(80);
  const q = [['견', 0.735, 0.285], ['우', 0.735, 0.735], ['직', 0.275, 0.285], ['녀', 0.275, 0.735]];
  for (const [ch, u, v] of q) { x.save(); x.translate(sx + u * s, sy + v * s); x.scale(0.92, 1.04); x.fillText(ch, 0, 3); x.restore(); }
  const tex = canvasTexture(c, { aniso: 8 });
  const D = 390, h = ph * D, w = (h * W) / H, a = (pitch * Math.PI) / 180;
  const m = new ShaderMaterial({
    depthWrite: false, depthTest: false, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { ...U, uTex: { value: tex }, uShow: { value: 0 }, uGone: { value: 0 } },
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*mat4(mat3(viewMatrix))*modelMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vU; uniform sampler2D uTex, uNoise; uniform float uShow, uGone;
      void main(){
        vec3 t = texture2D(uTex, vU).rgb;
        float n = texture2D(uNoise, vU*vec2(0.9,2.7)).r, n2 = texture2D(uNoise, vU*vec2(3.0,9.0)).g;
        // 위에서 아래로, 먹이 스미듯 나타난다
        float p = uShow*1.75 - (1.0-vU.y)*0.95 - (n-0.5)*0.55;
        float ink = smoothstep(0.0,0.34,p);
        float body = smoothstep(0.62-0.34*ink, 0.72-0.20*ink, t.r + (n2-0.5)*0.30*(1.0-ink)) * ink;
        vec3 gold = mix(vec3(0.72,0.47,0.17), vec3(1.0,0.80,0.46), smoothstep(0.30,0.72,n*0.6+n2*0.4));
        float sp = smoothstep(0.05,0.30,uShow*1.6-1.18);                                          // 낙관은 맨 끝에 찍힌다
        float seal = smoothstep(0.4,0.6,t.g)*sp*(1.0-0.28*smoothstep(0.55,0.70,n2));
        float carve = smoothstep(0.4,0.6,t.b);
        vec3 c = gold*1.02; float a = body*0.96;
        vec3 red = mix(vec3(0.62,0.055,0.040), vec3(0.95,0.83,0.66), carve*0.92);
        c = mix(c, red, step(0.02,seal)); a = max(a, seal*0.96);
        a *= 1.0-uGone;
        gl_FragColor = vec4(c, a);
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(2 * w, 2 * h), m);
  mesh.position.set(px * D, Math.sin(a) * D + Math.cos(a) * py * D, -Math.cos(a) * D + Math.sin(a) * py * D); mesh.rotation.x = a;
  mesh.renderOrder = -90; mesh.frustumCulled = false;
  return { mesh, set(show, gone) { m.uniforms.uShow.value = show; m.uniforms.uGone.value = gone; mesh.visible = show > 0 && gone < 1; } };
}
