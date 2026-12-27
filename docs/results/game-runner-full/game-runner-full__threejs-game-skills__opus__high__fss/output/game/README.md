# 달빛 여우 (Moonfox Runner)

three.js 3D 3차선 러너. 서버나 로그인 없이 브라우저만으로 돌아갑니다.

## 실행
- **빌드 결과물**: `game/dist/` (상대 경로 빌드). 아무 정적 서버로 열면 됩니다.
  작업 폴더 루트를 서빙하면 루트의 `index.html`이 `game/dist/index.html`로 이동시킵니다.
  예: `python -m http.server 8000` → http://127.0.0.1:8000/
- QA 훅(`window.__THREE_GAME_TEST_HOOKS__`)은 개발 서버이거나 주소에 `?qa`를 붙였을 때만 켜집니다. 배포 빌드를 검사 스크립트로 볼 때는 `game/dist/index.html?qa`로 여세요.
- 마지막 플레이 점검: `node scripts/e2e-static.mjs http://127.0.0.1:8000/ artifacts/pass-7` (결과물 폴더 루트를 정적 서버로 열고 실제 키보드·마우스·터치로 시작 → 조작 → 일시정지 → 게임 오버 → R·버튼·스페이스 재시작 → 새로 고침 뒤 최고 점수), `node scripts/dist-root-check.mjs <dist를 루트로 연 url>`
- 개발: `cd game && npm install && npm run dev` → http://127.0.0.1:5188
- 테스트: `npx playwright test` (공정성 + 실제 입력 흐름 + 봇 플레이테스트). 5188 포트가 이미 쓰이고 있으면 `GAME_PORT=5191 npx playwright test`
- 사람 모델 봇 플레이테스트: `node scripts/playtest.mjs http://127.0.0.1:5188/ 32 out.json` (초보/보통/숙련 × 32판, 구간별 피격률·원인 리포트)
- 손맛 캡처: `node scripts/feel-capture.mjs` (실제 충돌 슬로모션, 콤보 팝업, 아슬아슬, 마지막 목숨, 재개 대기)
- 특수 효과 캡처: `node scripts/vfx-capture.mjs <url> <출력 폴더>` (점수·충돌·가호·파괴·가호 종료의 준비→터짐→여운 프레임 시트), `node scripts/vfx-realtime.mjs <url> <출력 폴더>` (실제 플레이 중 록온·흡입 장면)
- 화면 글자 맞춤 검사: `node scripts/ui-check.mjs <url> <출력 폴더>` (6개 화면 크기 × 시작·플레이·가호·일시정지·게임 오버, 가장 긴 값으로 넘침·잘림·줄바꿈·겹침·44px 미만 터치 영역 검사 + 스크린샷)
- 성능·메모리 프로파일: `node scripts/profile.mjs <url> <out.json> [--vsync] [--dpr=2] [--cycles=12] [--soak=60]` (1440×900 고정 장면별 프레임 시간, CPU update/render, 재시작 반복 뒤 힙·지오메트리·DOM·리스너, 장시간 힙, 재시작 직후 상태, 콘솔 오류)
- 셰이더 지연 컴파일 검사: `node scripts/shader-check.mjs <dev url>` (사건마다 새로 생긴 셰이더 프로그램), 피격 깜빡임 검사 `node scripts/blink-check.mjs <url>`, 정리 검사 `node scripts/dispose-check.mjs <dev url>`, 해상도·MSAA 비교 `node scripts/render-ablation.mjs <dev url> <dpr>`
- 그래픽 근접 캡처: `node scripts/closeup.mjs <url> <출력 폴더> <prefix>` (DPR 2 전체 화면·여우 확대·길·통나무/가지 근접)
- 튜닝 수치: `src/game/config.ts`, 난이도 곡선·장애물 조합: `src/game/Spawner.ts`

## 조작
←/→ 또는 A/D 차선 이동 · 스페이스/↑/W 점프 · ↓/S 슬라이드 · P/Esc 일시정지 · M 음소거 · R 다시 시작(일시정지·게임 오버에서) · 휴대폰: 스와이프

## 구조
| 경로 | 역할 |
|---|---|
| `src/game/Game.ts` | 상태 머신(타이틀/플레이/일시정지/쓰러짐/게임 오버), 충돌, 점수·콤보·파워업, 테스트 훅 |
| `src/game/Spawner.ts` | three.js와 무관한 장애물·반딧불 생성기 + 공정성 검증기 |
| `src/game/difficulty.ts` | 속도 곡선과 그 적분(거리), 역함수(도착 시각) |
| `src/entities/Fox.ts` | 여우 리그(그룹 구조)와 차선/점프/버퍼/슬라이드 물리, 스쿼시·스트레치, 접지 그림자 |
| `src/entities/FoxModel.ts` | 단면을 이어 만든(로프트) 여우 몸통·머리·다리·꼬리 지오메트리와 털 색 |
| `src/world/materials.ts` | 림·외곽선 셰이더, 표면 역할(`aSurf`: 나무껍질/돌/잎/나이테/이끼/털) 절차 셰이더, 바람 흔들림 |
| `src/world/*` | 숲 환경(길 조각 풀, 인스턴싱한 나무/수풀/풀/고사리), 장애물 모델과 풀, 반딧불/파워업 풀 |
| `src/vfx/*` | 사건별 특수 효과(`MoonVfx`), 빌보드·파편·호 리본·달빛 기둥·바닥 문양·꼬리띠, 충격파 포스트 패스, 주인공/장애물 가림 방지 마스크(`clarity.ts`) |
| `src/systems/*` | 카메라 리그, Web Audio 합성음, 파티클, DOM HUD(`Hud.ts`: 게임 상태 → 화면 표시만 담당) |
| `index.html`, `src/styles.css` | 화면 구조(HUD·시작·일시정지·게임 오버, SVG 아이콘 묶음)와 공통 디자인 언어 |

외부 에셋은 쓰지 않았습니다. 모델·텍스처·소리는 모두 코드로 만들었습니다. 라이브러리는 three 0.184.0(MIT, npm으로 버전 고정 후 번들)입니다.

설계 문서: `artifacts/design.md` · 검증 기록: `artifacts/final-evidence.md`
