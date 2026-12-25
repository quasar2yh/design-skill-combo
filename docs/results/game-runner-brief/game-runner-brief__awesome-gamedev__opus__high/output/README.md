# 달빛 여우 — 숲길 질주

three.js(r187)로 만든 3D 러너 게임입니다. 빌드 과정 없이 이 폴더를 정적 웹 서버로 열면 바로 실행됩니다.

```bash
npx serve .          # 또는: python -m http.server 8000
```

- `index.html` · `style.css` · `game.js` — 게임 전체 (three.js는 jsDelivr CDN `three@0.187.0`에서 불러옴)
- 소리는 Web Audio로 실시간 합성, 텍스처는 캔버스로 생성 → 외부 에셋 파일 없음
- 최고 기록은 브라우저 localStorage에 저장
- `?seed=123` 을 붙이면 장애물 배치가 고정됩니다

조작: ← → / A D 차선 이동 · ↑ / W / Space 점프 · ↓ / S 슬라이드 · Shift / E 정령 질주 · P / Esc 일시정지 · M 소리
마우스: 화면 왼쪽/오른쪽 클릭 차선 이동 · 가운데 클릭 점프 · 우클릭 슬라이드 · 휠 클릭 또는 게이지 클릭 정령 질주
