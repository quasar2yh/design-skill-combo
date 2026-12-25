# 반응로 방위전 — 1차 플레이어블 빌드

three.js r160(CDN 버전 고정)으로 만든 3D 탑다운 슈터입니다. 빌드 도구는 쓰지 않았습니다.

## 실행
폴더를 정적 웹 서버로 열면 됩니다. 예: `python -m http.server` 실행 후 `http://localhost:8000/`
(ES 모듈 때문에 `file://`로 바로 열면 동작하지 않습니다.)

## 파일
- `index.html` — 화면 구조(시작/강화/일시정지/결과/HUD), import map
- `style.css` — HUD와 화면 스타일
- `js/main.js` — 게임 전체(렌더링, 입력, 웨이브, 적 AI, 보스, 이펙트, HUD)
- `js/audio.js` — Web Audio 합성 효과음

## 수치 조정
수치는 `js/main.js` 맨 위의 `CFG` 객체에 모두 모여 있습니다.

## 디버그
`?debug`를 붙여 열면 콘솔에서 `__dbg`를 쓸 수 있습니다.
- `__dbg.toWave(5)` — 보스로 이동
- `__dbg.god()` — 무적
- `__dbg.stress()` — 적 60기와 적 탄 300발 동시 생성
