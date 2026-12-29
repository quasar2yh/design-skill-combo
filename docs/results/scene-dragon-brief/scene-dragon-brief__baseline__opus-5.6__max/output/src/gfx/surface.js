// 표면 재질: 산(바위+눈), 용의 비늘/뿔/입속, 날개막, 눈알
import { ShaderMaterial, DoubleSide } from 'three';
import { U, GLSL_BASE, GLSL_SHADOW, GLSL_OCC } from './common.js';

const LIGHT = /* glsl */`
// 눈 표면의 반짝임: 작은 결정마다 다른 방향의 거울
float glint(vec3 p, vec3 n, vec3 h, float cell) {
  vec3 q = p * cell, i = floor(q), f = fract(q) - 0.5; float r = hash13(i); if (r < 0.80) return 0.0;
  vec3 t = vec3(hash13(i + 1.7), hash13(i + 5.1), hash13(i + 9.4)) - 0.5; vec3 m = normalize(n + t * 1.5);
  return (1.0 - smoothstep(0.10, 0.42, length(f - t * 0.35))) * smoothstep(0.975, 0.998, dot(m, h)) * r;
}
vec3 snowShade(vec3 p, vec3 n, vec3 v, float sh, float ao, float dist) {
  vec3 alb = vec3(0.80, 0.85, 0.93); float nl = dot(n, uSunDir);
  vec3 c = alb * (uSunCol * sh * max(nl, 0.0) + ambientAt(n) * ao);
  // 눈 속으로 스며든 빛: 경계가 부드럽고 살짝 따뜻하다
  c += alb * uSunCol * sh * vec3(0.10, 0.075, 0.09) * sat(nl * 0.5 + 0.5) * (0.4 + 1.6 * pow(max(dot(-v, uSunDir), 0.0), 3.0));
  if (dist < 90.0) { vec3 h = normalize(v + uSunDir); float k = 1.0 - smoothstep(30.0, 90.0, dist); c += uSunCol * sh * k * (glint(p, n, h, 9.0) * 5.0 + glint(p + 3.3, n, h, 21.0) * 4.0 * (1.0 - smoothstep(10.0, 40.0, dist))) * step(0.0, nl + 0.15); }
  return c;
}
`;

export function terrainMaterial(tex, q, far = false) {
  return new ShaderMaterial({
    uniforms: { ...U, uRock: { value: tex.rock }, uNoiseT: { value: tex.noise } },
    defines: { SHADOW_TAPS: q.shadowTaps, ...(far ? { FAR: 1 } : {}), ...(q.rockDetail && !far ? { DETAIL: 1 } : {}) },
    vertexShader: /* glsl */`
      attribute vec4 aMask; varying vec3 vW, vN, vL; varying vec4 vM;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vL = position; vN = mat3(modelMatrix) * normal; vM = aMask; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: GLSL_BASE + (far ? '' : GLSL_SHADOW + GLSL_OCC) + LIGHT + /* glsl */`
      uniform sampler2D uRock, uNoiseT; varying vec3 vW, vN, vL; varying vec4 vM;
      vec4 tri(vec3 p, vec3 w, float s, out vec3 g) {
        vec4 a = texture(uRock, p.zy * s), b = texture(uRock, p.xz * s + 0.37), c = texture(uRock, p.xy * s + 0.71);
        vec2 x = a.xy * 2.0 - 1.0, y = b.xy * 2.0 - 1.0, z = c.xy * 2.0 - 1.0;
        g = w.x * vec3(0.0, x.y, x.x) + w.y * vec3(y.x, 0.0, y.y) + w.z * vec3(z.x, z.y, 0.0);
        return a * w.x + b * w.y + c * w.z;
      }
      void main() {
        vec3 N = normalize(vN), V = uCam - vW; float dist = length(V); V /= dist;
        vec3 w = pow(abs(N), vec3(5.0)); w /= w.x + w.y + w.z;
        vec3 q = vW; q.y += q.x * 0.22 + q.z * 0.10; vec3 g1, g2;
      #ifdef FAR
        vec4 h1 = tri(q, w, 1.0 / 210.0, g1), h2 = tri(q, w, 1.0 / 56.0, g2); float k2 = 0.8;
      #else
        vec4 h1 = tri(q, w, 1.0 / 14.0, g1), h2 = tri(q + 5.3, w, 1.0 / 3.7, g2); float k2 = 1.0 - smoothstep(30.0, 160.0, dist);
      #endif
        // 가까이서만 보이는 잔금과 눈 가장자리의 들쭉날쭉함
        float k3 = 0.0, fine = 0.0; vec4 h3 = vec4(0.5); vec3 g3 = vec3(0.0);
      #ifdef DETAIL
        k3 = 1.0 - smoothstep(18.0, 60.0, dist); if (k3 > 0.0) h3 = tri(q.zxy * 1.0 + 2.1, w.zxy, 1.0 / 1.25, g3);
      #endif
      #ifndef FAR
        fine = ((texture(uNoiseT, vW.xz * 0.31 + vW.y * 0.17).g - 0.62) * 0.62 + (texture(uNoiseT, vW.zx * 1.10 + vW.y * 0.63).r - 0.5) * 0.42 + (0.5 - h2.b) * 0.30) * (1.0 - smoothstep(60.0, 220.0, dist));
      #endif
        float n0 = texture(uNoiseT, vW.xz * 0.021).r, n1 = texture(uNoiseT, vW.xz * 0.11 + vW.y * 0.05).r;
        float sm = vM.y + (n1 - 0.5) * 0.55 + (h1.b - 0.45) * -0.30 + (N.y - 0.72) * 0.45 + fine * (1.0 - smoothstep(0.75, 1.0, vM.y)), sn = smoothstep(0.40, 0.56, sm);
        sn = max(sn, 0.55 * smoothstep(0.12, 0.40, sm) * (1.0 - smoothstep(0.16, 0.42, h2.b)) * k2); // 틈에 낀 눈
        // 바위: 회색 편마암, 지층마다 조금씩 다른 톤
        vec3 Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, N) < 0.0) Nf = -Nf; vec3 Nb = normalize(mix(N, Nf, 0.62)); // 깨진 면은 각지게
        vec3 pr = g1 * 1.35 + g2 * 0.80 * k2 + g3.yzx * 0.62 * k3; vec3 Nr = normalize(Nb + (pr - Nb * dot(pr, Nb)));
        float band = texture(uNoiseT, vec2(q.y * 0.055, 0.3 + n0 * 0.10)).r, tone = sat(h1.b * 0.75 + (band - 0.5) * 1.3 + (n1 - 0.5) * 0.35);
        vec3 rock = mix(vec3(0.030, 0.032, 0.037), vec3(0.128, 0.124, 0.122), tone) * (0.66 + 0.62 * h2.b * k2 + 0.31 * (1.0 - k2)) * mix(1.0, 0.62 + 0.76 * h3.b, k3);
        rock = mix(rock, rock * vec3(1.55, 1.08, 0.72), sat((h1.a - 0.56) * 3.0) * 0.55); // 녹물 든 결
        rock = mix(rock, vec3(0.020, 0.022, 0.025), sat((0.44 - h1.a) * 3.2) * 0.60 * (1.0 - w.y)); // 물이 흘러 검게 젖은 줄
        float cav = mix(1.0, sat(0.20 + h1.b * 1.25), 0.85) * mix(1.0, sat(0.35 + h2.b * 1.1), 0.7 * k2);
        // 눈: 바람이 한 방향으로 빗어 놓은 낮은 물결
        vec2 wq = vec2(dot(vW.xz, vec2(0.86, 0.51)), dot(vW.xz, vec2(-0.51, 0.86))), w1 = wq * vec2(0.026, 0.085), w2 = wq * vec2(0.11, 0.27) + 0.4; float s1 = texture(uNoiseT, w1).r, s2 = texture(uNoiseT, w2).r;
        vec2 ds = vec2(texture(uNoiseT, w1 + vec2(0.010, 0.0)).r - s1, texture(uNoiseT, w1 + vec2(0.0, 0.010)).r - s1) * 1.7 + vec2(texture(uNoiseT, w2 + vec2(0.012, 0.0)).r - s2, texture(uNoiseT, w2 + vec2(0.0, 0.012)).r - s2) * 0.55 * k2;
        vec3 Ns = normalize(N - vec3(0.86 * ds.x - 0.51 * ds.y, 0.0, 0.51 * ds.x + 0.86 * ds.y));
        float ao = vM.x; ao = mix(ao, ao * ao, 0.35);
      #ifdef FAR
        float sh = 1.0, oc = 1.0;
      #else
        float sh = shadowAt(vW, N, gl_FragCoord.xy), oc = dist < 220.0 ? bodyOcc(vW, N) : 1.0;
      #endif
        float nl = max(dot(Nr, uSunDir), 0.0) * smoothstep(-0.12, 0.10, dot(N, uSunDir));
        vec3 H = normalize(V + uSunDir), R = reflect(-V, Nr); float nv = max(dot(Nr, V), 0.02), rough = 0.62 - 0.22 * h2.b, a = rough * rough;
        vec3 cr = rock * (uSunCol * sh * nl + ambientAt(Nr) * ao * oc * cav);
        float F = 0.04 + 0.96 * p5(1.0 - max(dot(V, H), 0.0)); cr += uSunCol * sh * nl * ggx(max(dot(Nr, H), 0.0), a) * vis(nl, nv, a) * F;
        cr += skyGrad(normalize(vec3(R.x, abs(R.y), R.z))) * (0.04 + 0.20 * p5(1.0 - nv)) * 0.30 * ao * oc;
        vec3 cs = snowShade(vW, Ns, V, sh, ao * oc, dist);
        gl_FragColor = vec4(aerial(mix(cr, cs, sn), vW), 1.0);
      }`,
  });
}

// ---------------------------------------------------------------- 용
export const dragonUniforms = {
  uShed: { value: 0 },   // 눈이 떨어진 정도 0..1
  uFrost: { value: 1 },  // 비늘에 낀 서리
  uJaw: { value: 0 },    // 입이 벌어진 정도 0..1
  uFire: { value: 0 },   // 포효할 때 목 안쪽의 열기
};

// lid: 눈꺼풀. aMask1.z = 가장자리(0)에서 바깥(1), aMask1.w = 눈 앞뒤 방향
export function dragonMaterial(tex, q, lid = false) {
  return new ShaderMaterial({
    uniforms: { ...U, ...dragonUniforms, uScale: { value: tex.scales }, uPlate: { value: tex.plates }, uNoiseT: { value: tex.noise } },
    defines: { SHADOW_TAPS: q.shadowTaps, ...(lid ? { LID: 1 } : {}) },
    vertexShader: /* glsl */`
      #include <skinning_pars_vertex>
      attribute vec4 aMask0, aMask1; attribute float aSleep;
      #ifdef LID
      attribute vec3 aRestP;
      #endif
      uniform float uShed; varying vec3 vRest, vRN, vW, vN, vA, vB, vC; varying vec4 vM0, vM1; varying float vSnow;
      void main() {
        vec3 rest = position, p = position, n = normal;
      #ifdef USE_SKINNING
        #include <skinbase_vertex>
        mat4 M = boneMatX * skinWeight.x + boneMatY * skinWeight.y + boneMatZ * skinWeight.z + boneMatW * skinWeight.w;
      #else
        mat4 M = modelMatrix;
      #endif
      #ifdef LID
        rest = aRestP;
      #endif
        // 목 → 어깨 → 등 → 꼬리 순서로 눈이 흘러내린다
        float order = clamp((15.0 - rest.z) / 38.0, 0.0, 1.0);
        vSnow = aSleep * (1.0 - smoothstep(order * 0.62, order * 0.62 + 0.38, uShed));
        p += n * 0.11 * smoothstep(0.42, 1.0, vSnow);
        vec4 w = M * vec4(p, 1.0); mat3 R = mat3(M);
        vRest = rest; vRN = n; vW = w.xyz; vN = R * n; vA = R[0]; vB = R[1]; vC = R[2]; vM0 = aMask0; vM1 = aMask1;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: GLSL_BASE + GLSL_SHADOW + LIGHT + /* glsl */`
      uniform sampler2D uScale, uPlate, uNoiseT; uniform float uFrost, uJaw, uFire, uShed;
      varying vec3 vRest, vRN, vW, vN, vA, vB, vC; varying vec4 vM0, vM1; varying float vSnow;
      // 기본자세 공간에서 세 방향 투영. 비늘은 항상 꼬리(-Z) 쪽으로 눕는다
      vec4 scaleTri(sampler2D tx, vec3 p, vec3 w, float s, out vec3 g) {
        vec4 a = texture(tx, vec2(-p.z, p.y) * s), b = texture(tx, vec2(-p.z, p.x) * s + 0.43), c = texture(tx, vec2(p.y, p.x) * s + 0.17);
        vec2 x = a.xy * 2.0 - 1.0, y = b.xy * 2.0 - 1.0, z = c.xy * 2.0 - 1.0;
        g = w.x * vec3(0.0, x.y, -x.x) + w.y * vec3(y.y, 0.0, -y.x) + w.z * vec3(z.y, z.x, 0.0);
        return a * w.x + b * w.y + c * w.z;
      }
      void main() {
        vec3 rn = normalize(vRN), V = uCam - vW; float dist = length(V); V /= dist; vec3 Ng = normalize(vN);
        float n0 = texture(uNoiseT, vRest.zy * 0.11 + vRest.x * 0.07).r, n1 = texture(uNoiseT, vRest.zy * 0.43 + vRest.x * 0.31).r;
        vec3 N, col, f0 = vec3(0.045); float rough, cav = 1.0, ao = vM0.z, tubercle = 0.0, horn = 0.0, soft = 1.0, flesh = 0.0, seam = 1.0, edgeK = 1.0;
      #ifdef LID
        // 눈꺼풀: 가장자리를 따라 도는 주름과 잔 알갱이, 젖은 테두리
        float s0 = vM1.z, f1 = vM1.w; vec2 uv = vec2(f1 * 1.30, s0 * 0.86); vec4 gr = texture(uPlate, uv * 1.15 + 0.13); float rim = 1.0 - smoothstep(0.035, 0.11, s0);
        vec3 d1 = dFdx(vW), d2 = dFdy(vW), q2 = cross(d2, Ng), q1 = cross(Ng, d1); vec2 u1 = dFdx(uv), u2 = dFdy(uv);
        vec3 Tn = q2 * u1.x + q1 * u2.x, Bn = q2 * u1.y + q1 * u2.y; float im = inversesqrt(max(dot(Tn, Tn), dot(Bn, Bn)) + 1e-12);
        float wa = s0 * 40.0 + (texture(uNoiseT, vec2(f1 * 0.8, s0 * 0.35)).r - 0.5) * 10.0, wk = smoothstep(0.09, 0.22, s0) * (1.0 - 0.5 * smoothstep(0.5, 1.0, s0));
        vec2 sl = (gr.xy * 2.0 - 1.0) * 0.85 * (1.0 - rim) + vec2(0.0, -cos(wa) * 0.42 * wk);
        N = normalize(Ng + (Tn * sl.x + Bn * sl.y) * im);
        cav = mix(0.30 + 0.70 * gr.b, 1.0, rim) * (0.78 + 0.22 * sin(wa) * wk) * (1.0 - 0.45 * smoothstep(0.55, 0.95, s0));
        col = mix(vec3(0.052, 0.040, 0.033), vec3(0.036, 0.031, 0.030), smoothstep(0.15, 0.7, s0)) * (0.55 + 0.9 * gr.a); col = mix(col, vec3(0.012, 0.008, 0.007), rim);
        rough = mix(0.52, 0.22, rim); tubercle = gr.b * 0.6;
      #else
        horn = smoothstep(0.75, 0.95, vM0.x); float tooth = smoothstep(0.25, 0.45, vM0.x) * (1.0 - horn), scute = vM0.y, headK = vM0.w; flesh = vM1.x; soft = 1.0 - max(horn, tooth); edgeK = 1.0 - 0.7 * vM1.z; // 날개뼈 둘레에는 하늘 대신 막이 있다
        vec3 w = pow(abs(rn), vec3(4.0)); w /= w.x + w.y + w.z;
        vec3 g = vec3(0.0), gb = vec3(0.0); vec4 h = vec4(0.5), hb = vec4(0.5); float ln = 1.0 / mix(3.3, 2.5, vM1.y);
        if (headK < 0.99) h = scaleTri(uScale, vRest, w, ln, g);
        if (headK > 0.01) { hb = scaleTri(uPlate, vRest, w, 1.0 / 1.30, gb); h = mix(h, hb, headK); g = mix(g, gb * 1.10, headK); }
        // 배 비늘판: 폭 넓은 가로 판이 차례로 겹친다
        float zx = clamp((vRest.z - 0.5) / 4.5, 0.0, 1.0), ph = 1.85 * vRest.z + 1.25 * (4.5 * (zx * zx * zx - 0.5 * zx * zx * zx * zx) + max(vRest.z - 5.0, 0.0)) + 2.3 * smoothstep(2.0, 3.8, vRest.z) * smoothstep(3.5, 5.3, vRest.y) - vRest.x * vRest.x * 0.10, f = fract(ph), fw = fwidth(ph); // 배에서 0.54 m, 목에서 0.32 m 간격
        float plate = smoothstep(0.0, 0.10 + fw, f) * (1.0 - smoothstep(0.93 - fw, 1.0, f)), pk = scute * (1.0 - smoothstep(0.25, 0.8, fw));
        vec3 gp = vec3(0.0, 0.0, mix(-0.42, 0.85, smoothstep(0.55, 0.96, f)) * smoothstep(0.0, 0.08, f)); seam = mix(1.0, 0.25 + 0.75 * plate, pk * soft);
        float sk = soft * (1.0 - flesh) * (1.0 - 0.85 * scute); g = g * 1.10 * sk + gp * pk * soft;
        if (horn > 0.5) { float rg = texture(uNoiseT, vec2(vM1.w * 2.2, atan(rn.x, rn.y) * 0.16)).b; g += vec3(0.0, 0.0, (rg - 0.4) * 0.5); }
        vec3 Nr = normalize(rn + g - rn * dot(g, rn)); N = normalize(vA * Nr.x + vB * Nr.y + vC * Nr.z);
        cav = mix(1.0, h.b, 0.86 * sk) * mix(1.0, 0.30 + 0.70 * plate, pk * soft); tubercle = h.b * sk;
        // 색: 등은 흑요석, 옆구리는 그을린 청동, 배는 황토
        float back = smoothstep(-0.20, 0.70, rn.y + (n0 - 0.5) * 0.55) * (1.0 - vM1.y * 0.5);
        col = mix(vec3(0.060, 0.050, 0.044), vec3(0.015, 0.018, 0.024), back);
        col = mix(col, vec3(0.018, 0.040, 0.044), sat((n0 - 0.50) * 3.2) * 0.60 * (1.0 - scute));
        col *= 0.62 + 0.76 * h.a; col = mix(col, col * vec3(2.3, 1.55, 0.85), smoothstep(0.74, 0.98, h.a) * 0.55);
        col += vec3(0.030, 0.023, 0.015) * smoothstep(0.80, 1.0, h.b) * sk * (0.4 + 0.6 * n1); // 닳은 비늘 등
        vec3 belly = mix(vec3(0.125, 0.075, 0.042), vec3(0.205, 0.140, 0.082), n1) * (0.60 + 0.40 * plate); col = mix(col, belly, scute * 0.90);
        col *= 0.78 + 0.44 * n1;
        vec3 hornC = mix(vec3(0.026, 0.021, 0.019), vec3(0.27, 0.205, 0.130), smoothstep(0.25, 1.0, vM1.w)) * (0.62 + 0.75 * texture(uNoiseT, vec2(vM1.w * 3.0, atan(rn.x, rn.y) * 0.30)).b);
        col = mix(col, hornC, horn); col = mix(col, vec3(0.50, 0.41, 0.28) * (0.55 + 0.45 * smoothstep(0.35, 0.75, vM1.w)), tooth);
        // 다문 입술 사이로 붉은 속살이 새어 보이지 않게, 벌어질 때만 드러낸다
        col = mix(col, mix(vec3(0.020, 0.014, 0.013), vec3(0.150, 0.026, 0.024) * (0.6 + 0.7 * n1), uJaw), flesh);
        rough = mix(mix(0.50, 0.38, h.a), 0.40, horn); rough = mix(rough, 0.52, scute); rough = mix(rough, 0.28, max(tooth, flesh)); rough = mix(rough, 0.68, 1.0 - h.b);
        ao *= mix(1.0, vM0.z, 0.4); f0 = mix(f0, vec3(0.092, 0.074, 0.050), sk * h.a);
        cav *= mix(1.0, 0.35 + 0.65 * uJaw, flesh);
      #endif
        // 새벽의 서리
        float fr = uFrost * soft * smoothstep(0.30, 0.95, tubercle + (n1 - 0.5) * 0.9) * sat(Ng.y * 0.6 + 0.45) * (1.0 - flesh); col = mix(col, vec3(0.30, 0.36, 0.44), fr * 0.40); rough = mix(rough, 0.7, fr * 0.6);
        // 쌓인 눈: 가장자리에 두께가 있고, 그 아래로 옅은 그늘이 진다
        vec2 sp2 = vRest.zx + vRest.y * vec2(0.37, 0.61); float grain = texture(uNoiseT, sp2 * 0.40).a, lump = texture(uNoiseT, sp2 * 1.3).r;
        float hold = mix(1.0 - 0.9 * smoothstep(0.42, 0.66, vSnow), 2.6, smoothstep(0.0, 0.25, uShed)); // 두껍게 쌓인 곳은 빈틈이 없고, 털어 낼 때는 덩어리로 부서진다
        float sv = (vSnow + ((n1 - 0.5) * 0.34 + (lump - 0.5) * 0.30 + (tubercle - 0.6) * 0.09 + (grain - 0.5) * 0.06 * (1.0 - smoothstep(4.0, 16.0, dist))) * hold) * smoothstep(0.0, 0.06, vSnow), sc = smoothstep(0.31, 0.50, sv);
        cav *= 1.0 - 0.35 * smoothstep(0.22, 0.40, sv) * (1.0 - sc);
        // 빛
        float sh = shadowAt(vW, Ng, gl_FragCoord.xy), nl = max(dot(N, uSunDir), 0.0) * smoothstep(-0.18, 0.12, dot(Ng, uSunDir)), nv = max(dot(N, V), 0.03);
        vec3 H = normalize(V + uSunDir), R = reflect(-V, N); float a = rough * rough, vh = max(dot(V, H), 0.0);
        vec3 F = f0 + (1.0 - f0) * p5(1.0 - vh), Fv = f0 + (max(vec3(1.0 - rough), f0) - f0) * p5(1.0 - nv) * edgeK;
        vec3 c = col * (uSunCol * sh * nl * seam * mix(1.0, cav, 0.35) + ambientAt(N) * ao * cav);
        c += uSunCol * sh * nl * seam * ggx(max(dot(N, H), 0.0), a) * vis(nl, nv, a) * F * mix(1.0, cav, 0.6) * 1.15;
        vec3 env = mix(skyGrad(normalize(vec3(R.x, max(R.y, 0.0) + 0.02, R.z))), uBounce, 1.0 - smoothstep(-0.35, 0.05, R.y));
        c += mix(env, ambientAt(R), rough * 0.75) * Fv * ao * mix(1.0, cav, 0.75) * 1.30;
        // 살에 스미는 붉은 기운과, 포효할 때 목구멍의 열기
        c += col * uSunCol * sh * vec3(0.35, 0.10, 0.05) * sat(0.35 - abs(dot(Ng, uSunDir))) * 0.6 * soft;
        c += vec3(3.2, 0.75, 0.10) * uFire * flesh * (1.0 - smoothstep(13.6, 16.6, vRest.z)) * (0.5 + n1);
        if (sc > 0.001) {
          vec2 sd = vec2(texture(uNoiseT, sp2 * 0.62 + vec2(0.008, 0.0)).r, texture(uNoiseT, sp2 * 0.62 + vec2(0.0, 0.008)).r) - texture(uNoiseT, sp2 * 0.62).r;
          vec3 ns = normalize(rn - vec3(sd.y, 0.0, sd.x) * 5.0); c = mix(c, snowShade(vW, normalize(mix(vA * ns.x + vB * ns.y + vC * ns.z, vec3(0.0, 1.0, 0.0), 0.18)), V, sh, mix(ao, 1.0, 0.4), dist), sc);
        }
        gl_FragColor = vec4(aerial(c, vW), 1.0);
      }`,
  });
}

export function membraneMaterial(tex, q) {
  return new ShaderMaterial({
    uniforms: { ...U, ...dragonUniforms, uNoiseT: { value: tex.noise }, uPlate: { value: tex.plates } }, side: DoubleSide, defines: { SHADOW_TAPS: q.shadowTaps }, alphaToCoverage: q.msaa > 0,
    vertexShader: /* glsl */`
      attribute vec3 aRest; attribute vec4 aPatch; attribute float aSleep; uniform float uShed;
      varying vec3 vW, vN; varying vec2 vR; varying vec4 vP; varying float vSnow;
      void main() { vW = position; vN = normal; vR = aRest.xz; vP = aPatch; vSnow = aSleep * (1.0 - smoothstep(0.05, 0.55, uShed)); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: GLSL_BASE + GLSL_SHADOW + LIGHT + /* glsl */`
      uniform sampler2D uNoiseT, uPlate; uniform float uFrost; varying vec3 vW, vN; varying vec2 vR; varying vec4 vP; varying float vSnow;
      void main() {
        vec3 V = uCam - vW; float dist = length(V); V /= dist; vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
        float u = vP.x, v = vP.y, q = vP.z; vec2 R2 = vec2(abs(vR.x), vR.y);
        float e = texture(uNoiseT, R2 * 0.17 + q * 0.13).r, e2 = texture(uNoiseT, R2 * 0.62).g, m = texture(uNoiseT, R2 * 0.050 + 0.3).r;
        // 찢기고 해진 뒷가장자리
        float trail = q < 3.5 ? 1.0 - v : 1.0, tear = trail * 9.0 + (e - 0.40) * 3.4 + (e2 - 0.5) * 1.1, al = smoothstep(0.0, 0.10 + fwidth(tear), tear);
        if (q < 3.5) al *= 1.0 - smoothstep(0.93, 0.95, texture(uNoiseT, R2 * 0.075 + 0.61).b) * smoothstep(0.55, 0.85, v);
        #ifdef ALPHA_TO_COVERAGE
        if (al < 0.02) discard;
        #else
        if (al < 0.5) discard;
        #endif
        // 손가락뼈에서 비스듬히 갈라져 나오는 핏줄, 그 사이의 실핏줄 그물
        float ub = q < 2.5 ? min(u, 1.0 - u) : q < 3.5 ? u : 1.0 - u, w1 = v * 7.0 - ub * 3.6 + (e - 0.5) * 1.6 + q * 0.37 + (u > 0.5 && q < 2.5 ? 0.45 : 0.0), ln = 1.0 - abs(fract(w1) * 2.0 - 1.0), aw = fwidth(w1) * 1.6;
        float branch = (1.0 - smoothstep(0.03, 0.10 + aw, ln)) * (1.0 - smoothstep(0.16, 0.46, ub)) * (1.0 - smoothstep(0.15, 0.6, aw)), cap = 1.0 - smoothstep(0.12, 0.70, texture(uPlate, R2 * 0.16 + e * 0.03).b);
        // 손가락 사이를 가로지르는 탄력 주름
        vec2 uv = vec2(u, v); vec3 d1 = dFdx(vW), d2 = dFdy(vW), q2 = cross(d2, N), q1 = cross(N, d1); vec2 u1 = dFdx(uv), u2 = dFdy(uv); vec3 Tn = q2 * u1.x + q1 * u2.x, Bn = q2 * u1.y + q1 * u2.y; float im = inversesqrt(max(dot(Tn, Tn), dot(Bn, Bn)) + 1e-12);
        vec2 wp = vec2(u * 0.22 + q * 0.37 + side0(), v * 1.9 + e * 0.05); float r0 = texture(uNoiseT, wp).r; vec2 ws = vec2(texture(uNoiseT, wp + vec2(0.012, 0.0)).r - r0, texture(uNoiseT, wp + vec2(0.0, 0.012)).r - r0), rs = vec2(texture(uNoiseT, R2 * 0.21 + vec2(0.012, 0.0)).r, texture(uNoiseT, R2 * 0.21 + vec2(0.0, 0.012)).r) - texture(uNoiseT, R2 * 0.21).r;
        vec3 Nb = normalize(N - (Tn * (ws.x * 1.2 + rs.x * 2.2) + Bn * (ws.y * 3.4 + rs.y * 2.2)) * im);
        float bone = exp(-ub * 15.0), thick = 0.46 + 0.34 * cap + 0.85 * branch + 1.7 * bone + 0.75 * (0.62 - m) + 0.40 * (1.0 - e) + 0.65 * exp(-v * 4.5) + 0.40 * smoothstep(0.93, 1.0, v) + (r0 - 0.5) * 0.35;
        float sh = shadowAt(vW, N, gl_FragCoord.xy), nl = dot(Nb, uSunDir), dark = sat(0.85 * exp(-ub * 6.5) + 0.35 * cap + 0.45 * branch + (0.54 - m) * 2.2 + 0.5 * exp(-v * 3.5));
        vec3 alb = mix(vec3(0.078, 0.036, 0.028), vec3(0.021, 0.015, 0.016), dark) * (0.70 + 0.6 * e);
        vec3 c = alb * (uSunCol * sh * max(nl, 0.0) + ambientAt(Nb) * 1.1);
        // 뒤에서 비친 햇빛이 막을 통과한다: 두꺼운 곳일수록 붉고 어둡다
        float back = max(-nl, 0.0), look = pow(max(dot(-V, uSunDir), 0.0), 3.0);
        vec3 tr = exp(-vec3(0.62, 1.72, 3.15) * max(thick, 0.12)); tr = mix(tr, vec3(0.115, 0.085, 0.080) * (0.4 + tr.r), uFrost * 0.86); // 얼어붙은 동안에는 서리에 막혀 빛이 거의 지나지 못한다
         float shB = mix(shadowAt(vW, -N, gl_FragCoord.xy + 17.0), 1.0, 0.22);
        c += uSunCol * tr * shB * (back * 0.60 + 0.26 * look + 0.03) * (0.50 + 1.45 * look);
        c += ambientAt(-Nb) * tr * 0.30;
        vec3 H = normalize(V + uSunDir); float nv = max(dot(Nb, V), 0.03), a = 0.38; c += uSunCol * sh * max(nl, 0.0) * ggx(max(dot(Nb, H), 0.0), a) * vis(max(nl, 0.0), nv, a) * (0.045 + 0.35 * p5(1.0 - max(dot(V, H), 0.0))); // 가죽이라 스치는 각에서도 거울처럼 번쩍이지 않는다
        c += skyGrad(normalize(reflect(-V, Nb) + vec3(0.0, 0.25, 0.0))) * (0.018 + 0.20 * p5(1.0 - nv));
        float s = smoothstep(0.50 - 0.10 * uFrost, 0.66 - 0.10 * uFrost, vSnow * (0.42 + 0.55 * bone + 0.25 * exp(-v * 4.0)) + (e - 0.5) * 1.1 + (e2 - 0.5) * 0.45) * smoothstep(0.0, 0.15, vSnow); if (s > 0.001) c = mix(c, snowShade(vW, N.y < 0.0 ? -N : N, V, sh, 1.0, dist), s);
        gl_FragColor = vec4(aerial(c, vW), al);
      }`.replace('side0()', 'vP.w * 0.29'),
  });
}

export const eyeUniforms = { uPupil: { value: 0.5 }, uGaze: { value: [0, 0] }, uHaw: { value: 1 }, uOpen: { value: 1 }, uGlowE: { value: 0.3 } };
export function eyeMaterial(tex, q) {
  return new ShaderMaterial({
    uniforms: { ...U, ...eyeUniforms, uNoiseT: { value: tex.noise } }, defines: { SHADOW_TAPS: q.shadowTaps },
    // 메시 로컬: +Z = 시선, +Y = 위, +X = 앞(콧등 쪽)
    vertexShader: /* glsl */`varying vec3 vL, vW, vX, vY, vZ; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vL = normalize(position); vW = w.xyz; mat3 R = mat3(modelMatrix); vX = normalize(R[0]); vY = normalize(R[1]); vZ = normalize(R[2]); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: GLSL_BASE + GLSL_SHADOW + /* glsl */`
      uniform sampler2D uNoiseT; uniform float uPupil, uHaw, uOpen, uGlowE; uniform vec2 uGaze; varying vec3 vL, vW, vX, vY, vZ;
      void main() {
        vec3 n = normalize(vL), V = normalize(uCam - vW); vec3 v = vec3(dot(V, vX), dot(V, vY), dot(V, vZ)), s = vec3(dot(uSunDir, vX), dot(uSunDir, vY), dot(uSunDir, vZ));
        vec3 N = normalize(vX * n.x + vY * n.y + vZ * n.z);
        // 각막에서 굴절해 홍채 평면과 만나는 점
        vec3 g = normalize(vec3(uGaze, 1.0)), gx = normalize(cross(vec3(0, 1, 0), g)), gy = cross(g, gx), r = refract(-v, n, 0.74);
        const float D = 0.62; float t = (D - dot(n, g)) / min(dot(r, g), -0.08); vec3 ip = n + r * max(t, 0.0); vec2 p = vec2(dot(ip, gx), dot(ip, gy)) / 0.80; float rr = length(p), an = atan(p.y, p.x);
        float fi = texture(uNoiseT, vec2(an * 0.80, rr * 0.16)).r, fj = texture(uNoiseT, vec2(an * 2.4 + 0.3, rr * 0.30)).b, fk = texture(uNoiseT, p * 0.55 + 0.4).r;
        vec3 iris = mix(vec3(1.0, 0.62, 0.10), vec3(0.86, 0.27, 0.025), smoothstep(0.18, 0.72, rr + (fi - 0.5) * 0.35)); iris = mix(iris, vec3(0.16, 0.030, 0.008), smoothstep(0.70, 0.98, rr + (fi - 0.5) * 0.12));
        iris *= 0.10 + 1.25 * fi * fi * (0.35 + 1.5 * fj); iris = mix(iris, vec3(1.0, 0.80, 0.26), smoothstep(0.60, 0.86, fk) * (1.0 - smoothstep(0.25, 0.75, rr)) * 0.45);
        // 세로로 찢어진 동공
        float hh = 0.86, pw = mix(0.045, 0.52, uPupil) * pow(max(1.0 - pow(abs(p.y) / hh, 2.0), 0.0), mix(1.15, 0.6, uPupil)), wob = (fi - 0.5) * 0.03, pd = abs(p.x) - pw - wob, aa = fwidth(p.x) * 1.2 + 0.012;
        float pup = 1.0 - smoothstep(-aa, aa, pd); pup *= step(abs(p.y), hh);
        iris = mix(iris, vec3(1.0, 0.60, 0.12), exp(-max(pd, 0.0) * 15.0) * 0.40);
        float sclera = smoothstep(0.98, 1.06, rr); vec3 base = mix(iris, vec3(0.020, 0.010, 0.008), sclera); base *= 1.0 - pup * 0.985;
        float sh = shadowAt(vW, N, gl_FragCoord.xy), nl = max(dot(N, uSunDir), 0.0); float sock = (1.0 - smoothstep(0.45, 0.98, abs(n.y))) * (1.0 - smoothstep(0.62, 1.02, abs(n.x))) * mix(0.25, 1.0, uOpen);
        // 빛이 들어온 반대쪽 홍채가 환해진다
        float ca = pow(sat(0.5 - 0.62 * dot(p, normalize(s.xy + 1e-4)) * sat(1.0 - s.z)), 1.5);
        vec3 c = base * (uSunCol * sh * (nl * 0.60 + ca * 0.50) + ambientAt(N) * 1.15) * sock + base * vec3(1.0, 0.62, 0.30) * uGlowE * (1.0 - sclera);
        // 순막: 앞에서 뒤로 걷히는 반투명 막
        float hw = smoothstep(-0.10, 0.10, (1.45 - uHaw * 2.9) - n.x * 1.0 + (n.y * n.y) * 0.35 - 0.0); hw = 1.0 - hw; hw = uHaw >= 1.0 ? 0.0 : 1.0 - hw;
        c = mix(c, vec3(0.30, 0.27, 0.25) * (uSunCol * sh * nl + ambientAt(N)) * sock, hw * 0.80);
        // 젖은 각막: 해와 지평선이 비친다
        vec3 R = reflect(-V, N), H = normalize(V + uSunDir); float nv = max(dot(N, V), 0.02), F = 0.025 + 0.975 * p5(1.0 - nv);
        vec3 env = R.y > 0.0 ? skyGrad(R) : mix(skyGrad(vec3(R.x, 0.01, R.z)), uBounce * 1.1, 1.0 - smoothstep(-0.18, 0.0, R.y)); c += env * F * 1.8 * sock;
        c += uSunCol * sh * 2.6 * smoothstep(0.9984, 0.9994, dot(N, H)) * sock + uSunCol * sh * 0.09 * pow(max(dot(N, H), 0.0), 220.0) * sock;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

// 그림자 지도용
export function depthMaterial(skinned) {
  return new ShaderMaterial({
    side: DoubleSide, colorWrite: false,
    vertexShader: /* glsl */`
      #include <skinning_pars_vertex>
      void main() {
      #ifdef USE_SKINNING
        #include <skinbase_vertex>
        vec4 w = (boneMatX * skinWeight.x + boneMatY * skinWeight.y + boneMatZ * skinWeight.z + boneMatW * skinWeight.w) * vec4(position, 1.0);
      #else
        vec4 w = modelMatrix * vec4(position, 1.0);
      #endif
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }',
  });
}
