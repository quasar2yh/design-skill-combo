# 반응로 지킴이 — 첫 플레이어블 빌드

정비 로봇 한 대로 해킹 드론 웨이브 5개와 보스 "관제 코어"를 막아 궤도 정거장 반응로를 지키는 3D 탑다운 슈터입니다.

## 실행
이 폴더를 아무 정적 웹 서버로 열면 바로 실행됩니다(빌드 단계 없음). 예:

```
python -m http.server 8000
# 브라우저에서 http://localhost:8000/
```

`index.html`을 파일로 바로 열면 ES 모듈 제한 때문에 동작하지 않을 수 있으니 서버로 여세요. three.js와 글꼴은 CDN에서 불러오므로 인터넷 연결이 필요합니다.

## 조작
- WASD(또는 방향키) 이동 · 마우스 조준 · 왼쪽 클릭을 누르고 있으면 연사 · SPACE 대시(무적)
- 1·2·3 또는 클릭으로 강화 선택 · P/Esc 일시정지 · M 음소거 · Enter 시작/다시 시작
- 휴대폰: 왼쪽 스틱 이동, 오른쪽 스틱 조준+자동 사격, 대시 버튼, 오른쪽 위 일시정지

## 파일
- `index.html` — 화면 구성, import map(three@0.180.0 고정)
- `style.css` — HUD·메뉴
- `src/main.js` — 게임 규칙, 입력, 웨이브, 보스, 렌더링 갱신. 위쪽 `CFG`, `WAVES`, `BURST`에 수치가 모여 있습니다.
- `src/world.js` — 갑판, 조명, 상자, 반응로, 로봇·드론·보스 모델(전부 코드로 생성)
- `src/fx.js` — 인스턴싱 헬퍼, 파티클 풀, 피격 번쩍임 재질
- `src/audio.js` — Web Audio 합성 효과음

`?test`를 주소 뒤에 붙이면 자동 테스트용 `window.__game` 훅이 켜집니다(일반 플레이에는 영향 없음).

## 외부 리소스
- three.js 0.180.0 — MIT License — https://cdn.jsdelivr.net/npm/three@0.180.0/
- Pretendard 1.3.9 글꼴 — SIL Open Font License 1.1 — https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/
- 효과음은 Web Audio로 직접 합성했고, 텍스처는 캔버스로 생성했습니다. 이미지·오디오 파일은 없습니다.
