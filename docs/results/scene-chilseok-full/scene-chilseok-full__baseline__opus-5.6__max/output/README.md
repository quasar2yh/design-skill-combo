# 칠석 — 오작교

연출 콘티를 three.js로 옮긴 20초 반복 장면입니다. 소리는 없습니다.

## 열기

이 폴더를 정적 웹 서버로 열면 바로 재생됩니다. 라이브러리까지 `build/chilseok.js` 한 파일에 묶여 있어 인터넷 연결이 없어도 됩니다.

```
npx serve .        또는        python -m http.server
```

고친 뒤 다시 묶을 때만 Node.js가 필요합니다.

```
npm ci
npm run build
```

## 확인용 단축키

| 키 | 동작 |
|---|---|
| `1`–`6` | 그 숏의 첫 프레임으로 |
| 스페이스 | 멈춤 · 재생 |
| `←` `→` | 0.1초씩 이동 |
| `I` | 숏 번호 · 시간 · 렌즈 표시 |

## 어디를 고치나

| 바꿀 것 | 파일 |
|---|---|
| 숏 시각, 렌즈, 디졸브 길이, 걸음 박자 | `src/timeline.js` |
| 숏별 빛과 색 | `src/looks.js` |
| 카메라 움직임, 배우의 동선과 몸짓 | `src/director.js` |
| 먹선 굵기, 번짐, 한지 질감 | `src/ink/stage.js`, `src/ink/textures.js` |
| 하늘 · 은하수 · 별 궤적 · 구름 · 달 | `src/world/sky.js`, `src/world/river.js`, `src/world/banks.js` |
| 새의 모양, 군집 비행 규칙, 다리 모양 | `src/world/birds.js`, `src/world/flock.js`, `src/world/bridge.js` |
| 비 | `src/world/rain.js` |
| 견우 · 직녀 · 소 · 등롱 | `src/actors/` |

숏의 시작 시각을 옮길 때는 `src/timeline.js`와 함께 `src/director.js`에서 그 숏의 동작 시각(예: 숏 5의 손 맞잡기 14.3–15.0초)도 맞춰 주세요. 컷만 옮겨지고 동작은 따라오지 않습니다.

## 쓴 것

- [three.js](https://threejs.org) 0.188.0 (MIT) — npm 패키지, 버전 고정
- 묶기: esbuild 0.28.2 (MIT)
- 모델, 텍스처, 얼굴 그림은 모두 코드로 만들었고 외부 에셋은 없습니다.
