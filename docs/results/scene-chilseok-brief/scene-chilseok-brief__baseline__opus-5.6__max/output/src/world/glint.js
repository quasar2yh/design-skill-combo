// 두 손이 맞닿는 순간, 그 사이에서 피어나는 작은 별 하나
import { Mesh, PlaneGeometry, ShaderMaterial, AdditiveBlending } from 'three';
import { U } from '../core/paint.js';

export function createGlint() {
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { ...U, uAge: { value: 0 }, uAmt: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vQ;
      void main(){
        vQ = position.xy*2.0;
        vec4 c = viewMatrix*modelMatrix*vec4(0.0,0.0,0.0,1.0);
        c.xy += position.xy*1.5; c.z += 0.22;                     // 늘 화면을 바라보고, 손보다 조금 앞에 놓인다
        gl_Position = projectionMatrix*c;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vQ; uniform float uAge, uAmt;
      void main(){
        float d = length(vQ), a = max(uAge,0.0);
        float pop = smoothstep(0.0,0.16,a)*exp(-a*2.1), stay = smoothstep(0.1,0.9,a);
        float core = exp(-d*d*900.0)*1.25 + exp(-d*22.0)*0.42;
        float ray = exp(-abs(vQ.x)*70.0)*exp(-abs(vQ.y)*5.5) + exp(-abs(vQ.y)*70.0)*exp(-abs(vQ.x)*7.5);
        vec3 c = vec3(1.0,0.86,0.58)*(core*(pop*1.05+stay*0.10) + ray*pop*0.62) + vec3(1.0,0.66,0.30)*exp(-d*5.5)*(pop*0.26+stay*0.10);
        for (int i = 0; i < 14; i++) {                            // 흩어지며 떠오르는 별가루
          float k = float(i), an = k*2.39996, sp = 0.16+0.26*fract(k*0.618), life = clamp(a/(1.1+0.9*fract(k*0.377)),0.0,1.0);
          vec2 p = vec2(cos(an),sin(an)*0.8)*sp*(1.0-pow(1.0-life,2.2)) + vec2(0.03*sin(a*3.0+k), 0.26*life*life);
          float r = length(vQ-p);
          c += mix(vec3(1.0,0.80,0.46), vec3(0.80,0.90,1.0), step(0.6,fract(k*0.27)))*exp(-r*r*9000.0)*smoothstep(0.0,0.10,life)*pow(1.0-life,1.3)*1.15;
        }
        gl_FragColor = vec4(c*uAmt*smoothstep(1.0,0.75,d), 1.0);
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(1, 1), m);
  mesh.frustumCulled = false; mesh.renderOrder = 45; mesh.visible = false;
  return { mesh, set(age, amt, y) { m.uniforms.uAge.value = age; m.uniforms.uAmt.value = amt; mesh.position.set(0, y, 0); mesh.visible = age > 0 && amt > 0.002; } };
}
