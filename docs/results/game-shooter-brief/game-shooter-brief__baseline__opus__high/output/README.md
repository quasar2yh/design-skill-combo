# C-갑판 사수 — 폭주 드론 180초 방어전

three.js로 만든 3D 탑다운 슈터입니다. 고장 난 우주정거장 갑판에서 3분 동안 폭주 드론 떼를 막아 내세요.

## 실행
빌드 과정이 없습니다. 이 폴더를 정적 웹 서버로 열면 됩니다.
```
python -m http.server 8000
# 브라우저에서 http://localhost:8000
```
three.js(0.170.0)는 jsDelivr CDN에서 버전을 고정해 불러오므로 인터넷 연결이 필요합니다.

## 조작
- WASD / 방향키: 이동
- 마우스: 조준, 좌클릭 유지: 사격 (계속 쏘면 과열)
- Space / Shift: 대시 (짧은 무적)
- 우클릭 / E: EMP 충격파 (격추하면 충전, 최대 3회)
- P / Esc: 일시정지, M: 소리 켜기/끄기, R / Enter: 다시 시작

## 파일
- `index.html` — 화면 구성, import map
- `style.css` — HUD와 메뉴 스타일
- `main.js` — 게임 로직, 렌더링, 드론 AI
- `particles.js` — 파티클 시스템
- `audio.js` — Web Audio 합성 효과음과 배경음

개발용 점검 기능: `?sim=180` 을 붙이면 자동 봇으로 로직을 빠르게 시뮬레이션하고 결과를 `<html data-sim>` 속성에 기록합니다.
