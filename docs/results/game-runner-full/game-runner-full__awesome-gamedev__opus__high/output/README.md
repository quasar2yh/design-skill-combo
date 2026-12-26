# 달빛 여우 — 반딧불 숲길 (첫 플레이어블 빌드)

three.js(0.188.0, jsDelivr CDN 고정)로 만든 3D 러너입니다. 빌드 과정은 없습니다.

## 실행
이 폴더를 아무 정적 웹 서버로 열고 `index.html`에 접속하세요. 예:

```
npx serve .            # 또는
python -m http.server  # → http://localhost:8000/
```

ES 모듈과 import map을 쓰기 때문에 `file://`로 직접 열면 브라우저가 막을 수 있습니다. 처음 열 때 CDN에서 three.js를 받아 오려면 인터넷이 필요합니다.

## 파일
| 파일 | 내용 |
|---|---|
| `index.html` | HUD, 시작/일시정지/게임 오버 화면, import map |
| `js/main.js` | 렌더링, 여우, 입력, 충돌, 연출, 카메라 |
| `js/course.js` | 속도 곡선, 장애물 패턴, 공정성 규칙, 반딧불 배치 (three.js 없이 Node에서도 실행) |
| `js/audio.js` | Web Audio로 합성한 효과음과 배경 패드 |
| `tools/fairness-test.mjs` | 공정성 검사: `node tools/fairness-test.mjs 300` |

## 수치 조정
- 조작·연출: `js/main.js` 맨 위 `CFG`
- 속도·반응 시간·20초 규칙·생성 거리: `js/course.js`의 `TUNING`
- 장애물 간격 곡선: `gapTimeFor()`, 패턴 등장 시점과 비중: `PATTERNS`

## 디버그
`index.html?debug&seed=42`로 열면 같은 코스를 다시 볼 수 있고, `window.__game`으로 상태를 읽을 수 있습니다.
