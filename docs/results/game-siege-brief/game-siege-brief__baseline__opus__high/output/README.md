# 투석기 공성전 — 깃발을 떨어뜨려라

three.js + cannon-es로 만든 3D 물리 퍼즐 게임입니다. 빌드 과정이 없어서 이 폴더를 정적 웹 서버로 열면 바로 실행됩니다.

```bash
# 예시
npx serve .        # 또는
python -m http.server
```

(ES 모듈을 쓰기 때문에 `file://`로 직접 열면 동작하지 않습니다.)

## 파일
- `index.html` — UI와 import map (three@0.160.0, cannon-es@0.20.0, jsDelivr CDN에서 버전 고정)
- `style.css` — HUD/화면 스타일
- `js/main.js` — 렌더링, 입력, 카메라, 게임 진행
- `js/levels.js` — 스테이지 5개 데이터
- `js/physics.js` — 물리 세계와 바디 생성, 발사 계산
- `js/audio.js` — Web Audio로 합성한 효과음

텍스처와 효과음은 전부 코드로 생성하므로 외부 에셋 파일이 없습니다.
