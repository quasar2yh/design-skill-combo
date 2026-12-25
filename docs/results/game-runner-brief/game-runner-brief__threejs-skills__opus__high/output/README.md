# 달빛 여우길

여우 정령이 달빛 비치는 숲길을 끝없이 달리는 three.js 3D 러너 게임입니다.

## 실행
빌드 과정이 없습니다. 이 폴더를 정적 웹 서버로 열면 바로 실행됩니다.

```
python -m http.server 8000
# 브라우저에서 http://localhost:8000
```

(ES 모듈을 쓰기 때문에 `file://`로 직접 열면 동작하지 않습니다.)

## 파일
- `index.html` — 화면 구성(시작·일시정지·게임 오버·HUD), import map
- `style.css` — UI 스타일
- `main.js` — 게임 전체(씬, 여우 모델, 장애물, 반딧불, 입력, 효과음)

## 외부 라이브러리
- three.js r188 (`three@0.188.0`, jsDelivr CDN) — MIT License
  - 함께 쓴 애드온: EffectComposer, RenderPass, UnrealBloomPass, OutputPass, BufferGeometryUtils

모델, 텍스처, 소리는 모두 코드로 직접 만들었습니다(외부 에셋 없음).
