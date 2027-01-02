# 결 버즈 2 — 20초 제품 광고 장면

three.js로 만든 16:9 3D 장면입니다. 이 폴더를 정적 웹 서버로 열면 바로 재생되고, 20초마다 처음부터 반복합니다. 소리는 없습니다.

    python -m http.server 8000     # http://localhost:8000

주소 뒤에 `?t=17`을 붙이면 17초 장면에서 멈춥니다. 정지 화면이 필요할 때 쓰세요.

## 장면 구성

| 시간 | 화면 | 문구 |
| --- | --- | --- |
| 0–3.8초 | 밤바다처럼 보이는 표면. 아직 제품인 줄 모른다 | 소리에도 결이 있다 |
| 3.8–10.3초 | 이어버드가 한 바퀴 돌고, 뒤에서 나머지 한 짝이 나온다 | |
| 10.3–11.5초 | 빛줄기가 두 짝을 차례로 훑는다 | 두 귀에 흐르는 하나의 결 |
| 11.5–15.2초 | 빛이 퍼지며 케이스와 바닥이 드러나고, 카메라가 내려온다 | |
| 15.2–20초 | 제품과 이름. 불이 꺼지고 처음으로 돌아간다 | 결 버즈 2 / 결이 다른 소리 |

## 고치기

    npm install
    npm run build      # src/ → assets/
    npm run model      # src/shape.js의 치수를 바꿨을 때 3D 모델(src/model.bin)을 다시 만든다

- 문구: `index.html`, 나타나는 시각은 `src/title.js`의 `CUES`. 글꼴은 지금 문구에 쓴 글자 조각만 담았으니, 새 글자를 쓰면 `src/style.css`에 그 글자가 든 `@font-face` 조각을 더하세요.
- 카메라·조명·움직임: `src/film.js`
- 재질: `src/glsl.js`
- 제품 치수: `src/shape.js`

## 출처와 라이선스

- three.js 0.188.0 — MIT
- meshoptimizer 1.3.0 — MIT (모델 압축과 해제)
- 함렛(Hahmlet), npm `@fontsource-variable/hahmlet` 6.0.1 — SIL Open Font License 1.1
- esbuild 0.28.2 — MIT (빌드할 때만 사용)

전문은 `assets/LICENSES.txt`에 있습니다. 3D 모델, 재질, 조명은 모두 이 폴더의 코드로 만들었고 외부 이미지나 3D 에셋은 쓰지 않았습니다.
