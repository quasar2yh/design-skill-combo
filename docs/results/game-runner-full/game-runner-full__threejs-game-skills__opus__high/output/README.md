# 달빛 여우 — 첫 플레이어블 빌드

달빛 숲의 수호 정령 여우가 꺼져 가는 반딧불을 모으며 끝없는 숲길을 달리는 three.js 3D 러너.

## 실행
빌드 단계가 없습니다. 이 폴더를 아무 정적 웹 서버로 열면 바로 실행됩니다.

```bash
# 예시 1 (동봉된 의존성 없는 서버)
node tools/static-server.mjs 5188      # → http://127.0.0.1:5188/
# 예시 2
npx serve .   또는   python -m http.server 5188
```

- three.js `0.184.0`을 jsDelivr CDN에서 importmap으로 고정 버전 로드 (`index.html`).
- 서버·로그인 없음. 최고 점수와 음소거 설정은 `localStorage`(`moonfox.best`, `moonfox.muted`)에 저장.
- 인터넷 연결 필요(CDN의 three.js·폰트).

## 조작
| 입력 | 동작 |
|---|---|
| ← → / A D | 차선 이동 (3차선, 2.5m, 0.15초 ease-out) |
| 스페이스 / ↑ / W | 점프 (1.6m, 0.6초). 착지 전 120ms 안에 누르면 착지 순간 점프 |
| ↓ / S | 슬라이드 0.7초. 공중에서 누르면 급강하 후 슬라이드 |
| P / Esc | 일시정지 |
| M | 음소거 |
| R / 스페이스 | 게임 오버 화면에서 다시 시작 |
| 휴대폰(또는 마우스 드래그) | 좌우 스와이프 차선, 위 점프, 아래 슬라이드 |

## 폴더 구조
```
index.html, styles.css      화면/HUD/메뉴 (한국어)
src/config.js               모든 튜닝 수치 + 속도 곡선
src/patterns.js             장애물 패턴 생성기 + 공정성 검증기 (three 비의존, Node에서 테스트)
src/game.js                 상태 기계, 업데이트 순서, 충돌, 점수, 카메라, 테스트 훅
src/world.js                하늘/달/별, 안개, 조명, 길 조각 풀, 인스턴싱 숲
src/obstacles.js            장애물 InstancedMesh 슬롯 풀 + 달빛 윤곽선
src/pickups.js              반딧불(인스턴싱) + 달의 가호
src/fox.js                  절차적 여우 모델/애니메이션
src/particles.js            파티클 풀(빛가루, 흙먼지)
src/audio.js                Web Audio 합성 효과음
src/input.js, src/hud.js    입력 → 의도, DOM HUD
tests/                      공정성(Node), E2E·봇(Playwright)
tools/                      정적 서버, 스모크 캡처
artifacts/                  설계 문서, 검증 결과, 캡처
```

## 테스트 (선택, 개발용)
```bash
npm install                 # @playwright/test, pngjs (devDependencies만)
npm run test:fairness       # 200개 시드 × 6분 분량 줄 생성 → 공정성 전수 검사
npm run test:e2e            # 화면 흐름/조작/재시작/모바일/봇 플레이 (약 10분)
```

자세한 검증 결과는 `artifacts/final-evidence.md`.
