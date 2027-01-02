# 결 버즈 2 — 20초 제품 광고 장면

three.js로 만든 20초 길이의 16:9 장면입니다. 페이지를 열면 바로 재생되고, 끝나면 처음부터 반복합니다.

## 열기

이 폴더를 아무 정적 웹 서버로 열면 됩니다. 예: `npx serve .`
필요한 파일은 `index.html`과 `assets/film.js` 두 개이고, 실행 중에 외부로 나가는 요청은 없습니다.

`index.html?t=17.4`처럼 열면 그 시각의 정지 화면을 볼 수 있습니다(썸네일·검수용).

## 장면 구성

| 시간 | 장면 | 화면 글자 |
|---|---|---|
| 0–4.4초 | 케이스 뚜껑의 결을 아주 가까이서, 빛이 가로질러 지나감 | 소리에도 결이 있다 |
| 4.4–8.6초 | 이어폰 한쪽이 안쪽에서 바깥쪽 결무늬로 돌아섬 | |
| 8.6–12.6초 | 케이스가 열리고 두 이어폰이 빛을 받음 | 뚜껑 안쪽의 제품 이름 |
| 12.6–20초 | 도는 무대 위의 이어폰과 케이스 | 결 버즈 2 / 결이 다른 소리 |

## 고치기

- 문구: `src/copy.js` (새 글자를 쓰면 `npm run fonts`도 실행)
- 카메라·조명·타이밍: `src/film.js` — 모든 값이 시간의 함수라서 한 장면씩 바로 고칠 수 있습니다.
- 재질: `src/materials.js`, 제품 모양: `tools/sdf-product.mjs`와 `src/shape.js` (`npm run mesh`, 30초쯤)

```
npm install
npm run build   # index.html, assets/film.js 다시 만들기 (상대 경로)
```

## 출처와 라이선스

- [three.js](https://threejs.org) 0.187.0 — MIT (`assets/licenses/three.js-MIT.txt`)
- [fflate](https://github.com/101arrowz/fflate) 0.8.3, three.js에 포함된 사본 — MIT (`assets/licenses/fflate-MIT.txt`)
- [함렛(Hahmlet)](https://github.com/hyper-type/hahmlet) 글꼴, npm `@fontsource/hahmlet` 6.0.1에서 쓰는 글자만 추림 — SIL OFL 1.1 (`assets/licenses/Hahmlet-OFL.txt`)
- 제품 모델, 재질, 조명, 무대는 이 폴더의 코드로 직접 만들었습니다. 외부 3D 모델·이미지·영상은 쓰지 않았습니다.
