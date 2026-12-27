# 달빛 여우 — 최종 검증 기록 (첫 플레이어블 빌드)

## 무엇을 만들었나
- three.js 0.184.0(jsDelivr importmap, 버전 고정) 3D 엔드리스 러너. 빌드 없음 → 폴더를 정적 서버로 열면 바로 실행.
- 화면 흐름: 시작 화면 → 플레이 → 일시정지 → 게임 오버(점수·최고 점수·새 기록·통계) → R/스페이스/버튼 재시작.
- 절차적 에셋만 사용(외부 3D/이미지/오디오 생성 없음). 효과음은 Web Audio로 합성. 폰트 CDN 2종만 외부.

설계 문서: [design-brief.md](design-brief.md) (브리프·코어 루프 계약·트랙 계획), 진행 기록: [game-progress.md](game-progress.md)

## 사용한 스킬 리소스
- `threejs-game-director/SKILL.md`, `references/evidence-manifest.md`
- `threejs-gameplay-systems/SKILL.md`, `references/game-feel.md`(히트스톱·흔들림·스쿼시 패턴)
- `threejs-game-ui-designer/SKILL.md`
- `threejs-qa-release/SKILL.md`, `references/playtest-bot.md`, `scripts/inspect-threejs-canvas.mjs`
- `threejs-game-director/scripts/check_evidence.py`
- 스캐폴드(`create_threejs_game.py`)는 쓰지 않음: Vite 개발용 index.html은 정적 서버에서 바로 돌지 않아서, 요구사항("정적 서버로 열면 바로 실행")에 맞춰 무빌드 ES 모듈 구조로 직접 작성. 검사 도구의 훅 계약(`__THREE_GAME_TEST_HOOKS__`, `__THREE_GAME_DIAGNOSTICS__`)은 그대로 구현.

## 실행한 검증과 결과

### 1) 공정성 전수 검사 — `node tests/fairness.test.mjs` → **PASS**
결과 파일: [fairness-report.json](fairness-report.json)
- 200개 시드 × 6분 분량, 약 5만 줄 생성 → **규칙 위반 0**
- 같은 줄에 피할 길(빈칸/통나무/가지) 없는 줄 0, 처음 20초에 여러 차선 줄 0
- 연속 줄 사이 최소 반응 시간 **0.86초**(규칙 ≥ 0.8초, 도착 속도 기준으로 계산)
- 반딧불이 장애물 안에 있는 경우 0, 파워업이 장애물 3m 안에 있는 경우 0
- 달의 가호 등장 간격 **20.2–28.9초**(첫 등장 20.4–28.4초)
- 속도 곡선 자체 검증: 시뮬레이션 60초 시점 속도 14.52 m/s(=12×1.1²)

### 2) 실제 키 입력 E2E — `npx playwright test` (Chromium, 하드웨어 GPU: Intel D3D11)
| 테스트 | 결과 | 확인 내용 |
|---|---|---|
| 화면 흐름 + 조작 + 재시작 | 통과 | 첫 입력 전 오디오 잠김 → 스페이스 뒤 `running`; 스페이스 시작이 점프로 새지 않음; 차선 이동 0.25초 안 도착; 점프 최고점 1.45–1.65m·착지 0.45–0.9초; 슬라이드 0.7초; 공중 ↓ → 급강하 후 슬라이드; 착지 직전 점프 버퍼 실행; P/Esc 일시정지 중 거리 정지; M 음소거; 무입력 → 피격 3회 → 게임 오버; 최종 점수 HUD 일치·localStorage 저장; **R 재시작 시 목숨 3·피격 0·거리<10·반딧불 0·가호 0·차선 1·장애물 풀 초기화**; 두 번째 판 스페이스 재시작; 새로고침 후 최고 점수 유지; 클릭 시작; 콘솔 오류 0 |
| 봇(반응 0ms, 150초) | 통과 | 피격 0, 150초 생존, 최종 19.3 m/s, 점수 ≈10,300, fps 60, 런타임 공정성 위반 0 |
| 봇(반응 450ms, 150초) | 통과 | 피격 0 |
| 봇(반응 700ms, 170초) | 통과 | 피격 0, 20.6 m/s까지 |
| 모바일 390×844 + 리사이즈 | 통과 | 캔버스 390×844, 스와이프(좌·위·아래)가 차선/점프/슬라이드로 동작, 1024×600으로 바꾸면 캔버스 버퍼 = CSS×DPR |

봇 리포트: [bot-fast.json](playtest/bot-fast.json), [bot-slow.json](playtest/bot-slow.json), [bot-very-slow.json](playtest/bot-very-slow.json)

**봇 결과 해석(중요):** 반응을 700ms 늦춘 봇도 맞지 않았습니다. 0.8초 규칙을 지키는 한, 타이밍을 완벽하게 실행하면 언제나 살아남을 수 있다는 뜻입니다(공정성은 증명). 반대로 사람이 느끼는 긴장(읽기·판단·손 타이밍의 흔들림)은 이 봇으로 측정되지 않습니다. 후반 압박은 속도(2분 17.6 m/s, 3분 21.3 m/s), 줄 간격 축소(0.86–1.2초), 60초 이후 차선 전환을 강제하는 바위 배치에서 나옵니다. 숙련자 긴장도는 실제 사람 플레이테스트로 확인해야 하고, 조정 손잡이는 `src/patterns.js`의 `GAP_KEYS`·`TEMPLATE_WEIGHTS`입니다.

### 3) 캔버스 검사 — 매니페스트 [evidence.json](evidence.json), run `pass-3`
`inspect-threejs-canvas.mjs --manifest artifacts/evidence.json --seed 42` → 9/9 PASS, gpu=hardware, 렌더 예산 이내, 브라우저 오류 0.
`check_evidence.py --manifest` → "Evidence check passed".

| 상태 | 데스크톱 1280×720 | 모바일 390×844 |
|---|---|---|
| 시작 화면 | [png](pass-3/desktop-title.png) | [png](pass-3/mobile-title.png) |
| 플레이 | [png](pass-3/desktop-active-play.png) | [png](pass-3/mobile-active-play.png) |
| 달의 가호 | [png](pass-3/desktop-power.png) | — |
| 후반(≈135초) | [png](pass-3/desktop-late-game.png) | — |
| 일시정지 | [png](pass-3/desktop-paused.png) | — |
| 게임 오버 | [png](pass-3/desktop-gameover.png) | [png](pass-3/mobile-gameover.png) |

렌더러 수치(데스크톱 플레이 중): draw calls 105–112, 삼각형 ≈16.4만, geometries 47–54, textures 18. 봇 플레이 중 fps 60(vsync 상한), 정지 장면 측정 시 150–200fps.

### 4) 모션 캡처(정지하지 않은 실제 플레이)
[contact-sheet.png](motion/contact-sheet.png) — 윗줄: 점프(도약 흙먼지 → 체공 → 착지 흙먼지), 아랫줄: 피격 뒤 1.5초 무적 깜빡임(프레임 4–5에서 여우가 사라짐).
측정된 체공 높이 샘플: 0.17 → 1.15 → 1.51 → 1.30 → 0.48 → 착지.

## 오브젝트 풀 / 인스턴싱
- 길: 20m 조각 6개를 앞뒤로 재활용. 숲(소나무·활엽수)·고사리·돌·버섯: InstancedMesh 5개, 지나간 인스턴스만 앞으로 재배치.
- 장애물: 종류별 InstancedMesh(통나무/세 차선 통나무/가지/바위) + 달빛 윤곽선 InstancedMesh, 고정 슬롯 풀(빈 슬롯은 크기 0 행렬). 스폰·회수 때만 행렬 갱신.
- 반딧불: InstancedMesh 코어 + 포인트 후광, 160칸 풀. 파티클: 고정 용량 링 버퍼(500 + 220).
- 월드 스크롤: `worldGroup.position.z = 거리` → 배치된 물체는 매 프레임 건드리지 않음.

## 알려진 한계 / 남은 위험
- 사람 대상 난이도 검증(특히 "2분 이후 숙련자 긴장")은 미실시 — 봇으로는 공정성만 증명됨.
- 실제 휴대폰 기기 성능·터치 감도는 미검증(헤드리스 모바일 뷰포트와 마우스 드래그 스와이프로만 확인).
- 테스트 훅(`__THREE_GAME_TEST_HOOKS__`)이 배포 빌드에도 노출됨(읽기 위주, `setState`/`setGod`는 테스트용). 출시 전 게이트 필요.
- CDN(three.js, 폰트) 접근이 막힌 환경에서는 실행되지 않음.
- Playwright 모바일 캡처는 데스크톱 GPU 기반이라 모바일 fps 근거가 아님.
