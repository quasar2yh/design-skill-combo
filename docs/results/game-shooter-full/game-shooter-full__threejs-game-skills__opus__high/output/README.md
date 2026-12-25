# 반응로 사수 (Reactor Guard) — 첫 플레이어블 빌드

정비 로봇 R-7이 해킹당한 드론 떼로부터 궤도 정거장 반응로를 지키는 3D 탑다운 슈터. three.js 0.184.0 + Vite + TypeScript.

## 실행

- **바로 플레이:** `dist/` 폴더를 아무 정적 웹 서버로 엽니다. 빌드가 상대 경로라 하위 경로에서도 동작합니다.
  예) 이 폴더에서 `python -m http.server 8000` 실행 후 `http://localhost:8000/dist/` 접속.
- 개발 서버: `npm install` → `npm run dev` (http://127.0.0.1:5188)
- 다시 빌드: `npm run build` (결과물은 `dist/`)

외부 에셋은 쓰지 않았습니다. 모델·텍스처는 코드와 캔버스로 만들고, 효과음은 Web Audio로 합성합니다. 서버·로그인은 필요 없습니다.

## 조작

| 입력 | 동작 |
|---|---|
| WASD / 방향키 | 이동 |
| 마우스 | 조준(상체가 커서를 향함) |
| 왼쪽 클릭 누르고 있기 | 사격 |
| Space | 대시(무적) |
| 1 · 2 · 3 / 카드 클릭 | 강화 선택 |
| P · Esc | 일시정지 |
| M | 음소거 |
| Enter / R | 시작 / 결과 화면에서 다시 시작 |
| 휴대폰 | 왼쪽 스틱 이동, 오른쪽 스틱 조준·자동 사격, 대시 버튼, II 일시정지 |

## 구조

```
src/game/config.ts     모든 수치(사양값/조정값 주석 표시)
src/game/Game.ts       상태 머신(타이틀→웨이브→휴식→강화→보스→결과), 전투, 카메라, 테스트 훅
src/game/Waves.ts      웨이브 구성표
src/game/Upgrades.ts   강화 6종
src/systems/Enemies.ts 적 AI + 인스턴싱 렌더(피격 섬광 셰이더)
src/systems/Bullets.ts 탄 오브젝트 풀 + 인스턴싱 렌더
src/systems/Fx.ts      불꽃·파편·충격파·예고선(모두 풀+인스턴싱)
src/systems/Audio.ts   Web Audio 합성 효과음
src/entities/          로봇, 보스, 드론 지오메트리
src/world/             갑판·상자·반응로·조명, 캔버스 텍스처
src/ui/Hud.ts          HUD·카드·결과 화면·화면 밖 화살표
scripts/qa-*.mjs       브라우저 QA(봇 플레이, 상태 캡처, 성능 스트레스)
artifacts/             설계 문서, 검증 기록, 캡처
```

검증 기록: [artifacts/final-evidence.md](artifacts/final-evidence.md)
