// 화질 단계. 그래픽 장치 이름으로 시작점을 고르고, 재생 중에는 내부 해상도만 더 조절한다.
//  px 내부 픽셀 상한, canvas 캔버스 픽셀 상한, msaa/ao/vol/dof/mb 표본 수, sun/torch/beam 그림자 해상도, refl 수면 반사 배율
//  leaves 잎 밀도, coins [비율, 둘레 분할], warm 예열 시점, probeAt 속도 측정 시점, slow 60fps가 어려울 때의 목표 시간(ms), min 해상도 하한 배율
//  lod 삼각형을 남기는 비율, aniso 비등방 필터, SH_N 그림자 표본 수
export const CFG = { lod: 1, leaves: 1, SH_N: 6 }; // 지금 쓰는 단계(장면을 만드는 모듈들이 읽는다)
export const TIERS = [
  { lod: 0.22, aniso: 1, SH_N: 3, px: 0.2304e6, canvas: 0.93e6, msaa: 0, ao: 0, vol: 8, volDiv: 4, dof: 16, mb: 6, torch: 512, sun: 1536, beam: 768, refl: 0.4, tex: 0.5, probe: 96, leaves: 0.34, coins: [0.5, 9], motes: 0.3, farCoins: false, reflFrom: 14.7, reflOut: false, warm: [1, 6.2, 9.8, 13, 15.2, 18.6], probeAt: [], slow: 1e9, min: 1 },            // 소프트웨어 렌더링
  { lod: 0.4, aniso: 4, SH_N: 4, px: 0.62e6, canvas: 1.3e6, msaa: 2, ao: 8, vol: 12, volDiv: 2, dof: 32, mb: 8, torch: 768, sun: 2048, beam: 1024, refl: 0.4, tex: 1, probe: 128, leaves: 0.6, coins: [0.8, 12], motes: 0.6, farCoins: false, reflFrom: 10.6, reflOut: true, warm: [0.6, 2.9, 6.2, 9.8, 12.9, 15.2, 18.6], probeAt: [1, 11], slow: 30, min: 0.6 }, // 휴대 기기
  { lod: 1, aniso: 4, SH_N: 6, px: 1.05e6, canvas: 2.1e6, msaa: 4, ao: 10, vol: 18, volDiv: 2, dof: 48, mb: 10, torch: 1024, sun: 3072, beam: 1536, refl: 0.45, tex: 1, probe: 192, leaves: 1, coins: [1, 14], motes: 1, farCoins: false, reflFrom: 10.6, reflOut: true, warm: [0.6, 2.9, 6.2, 9.8, 12.9, 15.2, 18.6], probeAt: [1, 11], slow: 30, min: 0.6 }, // 내장 그래픽
  { lod: 1, aniso: 8, SH_N: 6, px: 2.1e6, canvas: 3.7e6, msaa: 4, ao: 12, vol: 24, volDiv: 2, dof: 56, mb: 14, torch: 1536, sun: 4096, beam: 2048, refl: 0.5, tex: 1, probe: 256, leaves: 1, coins: [1, 18], motes: 1, farCoins: true, reflFrom: 10.6, reflOut: true, warm: [0.6, 2.9, 6.2, 9.8, 12.9, 15.2, 18.6], probeAt: [1, 11], slow: 30, min: 0.5 },  // 외장 그래픽
];
export function pickTier(gl) {
  let n = ''; try { const e = gl.getExtension('WEBGL_debug_renderer_info'); n = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).toLowerCase(); } catch { /* 이름을 숨기는 브라우저 */ }
  if (/swiftshader|llvmpipe|softpipe|software|basic render/.test(n)) return 0;
  if (/mali|adreno|powervr|videocore/.test(n) || /android|iphone/i.test(navigator.userAgent)) return 1;
  if (/nvidia|geforce|rtx|quadro|radeon (rx|pro)|apple/.test(n)) return 3;
  return 2;
}
