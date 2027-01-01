// 숏별 빛과 색. 아트 팀이 손볼 값은 여기에 모았다. 색은 화면에 보이는 값(0–1) 그대로다.
//   KeyDir/KeyCol  밝은 면을 만드는 빛의 방향과 색      Shade    그늘에 곱하는 색
//   WarmDir/Col    서쪽(등불) 윤곽 빛                  CoolDir/Col  동쪽(달) 윤곽 빛
//   Under          발밑 은하수가 아래에서 올려 비추는 빛   LampCol/LampR  등불 점광의 색과 닿는 거리
//   RimW           윤곽 빛이 시작되는 자리(작을수록 넓다)
const OFF = [0, 0, 0];
export const LOOKS = {
  2: { KeyDir: [0.25, 0.9, 0.35], KeyCol: [1.0, 1.05, 1.15], Shade: [0.60, 0.68, 0.85], WarmCol: OFF, CoolDir: [0, 1, 0], CoolCol: [0.10, 0.14, 0.20], Under: [0.5, 0.6, 0.8] },
  // 따뜻한 등불빛
  3: {
    KeyDir: [-0.55, 0.62, 0.62], KeyCol: [1.06, 0.98, 0.86], Shade: [0.52, 0.52, 0.62], WarmDir: [-1, 0.2, -0.1], WarmCol: [0.55, 0.34, 0.14], CoolDir: [1, 0.4, -0.3], CoolCol: [0.10, 0.14, 0.22],
    Under: [0.10, 0.14, 0.22], LampCol: [0.95, 0.58, 0.24], LampR: 1.5,
  },
  // 차가운 달빛
  4: { KeyDir: [0.45, 0.62, 0.66], KeyCol: [0.96, 1.02, 1.12], Shade: [0.55, 0.62, 0.80], WarmCol: OFF, CoolDir: [1, 0.5, -0.2], CoolCol: [0.38, 0.48, 0.62], Under: [0.10, 0.14, 0.22] },
  // 두 빛이 만난다: 등불은 직녀의 얼굴에, 달빛은 견우의 얼굴에 닿는다
  5: {
    KeyDir: [-0.28, 0.62, 0.66], KeyCol: [1.0, 0.985, 0.98], Shade: [0.56, 0.60, 0.77], WarmDir: [-1, 0.25, 0], WarmCol: [0.80, 0.52, 0.24], CoolDir: [1, 0.35, 0], CoolCol: [0.46, 0.60, 0.80],
    Under: [0.16, 0.20, 0.30], RimW: 0.45,
  },
  6: { KeyDir: [0.2, 0.85, 0.45], KeyCol: [0.96, 1.0, 1.10], Shade: [0.58, 0.64, 0.80], WarmDir: [-1, 0.2, 0], WarmCol: [0.30, 0.19, 0.08], CoolDir: [1, 0.5, 0], CoolCol: [0.22, 0.30, 0.42], Under: [0.4, 0.5, 0.7] },
};
export const LOOK_BASE = { WarmDir: [-1, 0.2, 0], LampCol: OFF, LampR: 1.5, RimW: 0.52 };

// 하늘에 번지는 바림(등불·달)
export const WASH = {
  lantern: { color: [0.66, 0.41, 0.20], amount: 0.92, size: 0.30 },
  moon: { color: [0.47, 0.56, 0.72], amount: 0.62, size: 0.30 },
  lanternFar: { color: [0.62, 0.39, 0.20], amount: 0.86, size: 0.34 },
};
