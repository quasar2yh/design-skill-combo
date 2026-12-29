# 반응로 당직 (가제)

정비 로봇 한 대로 해킹당한 드론 떼를 막는 3D 탑다운 슈터의 첫 플레이어블 빌드입니다.

## 실행

이 폴더를 정적 웹 서버로 열면 바로 실행됩니다. 빌드 과정은 없습니다.

```
npx serve .
# 또는
python -m http.server 8080
```

three.js와 글꼴을 CDN에서 불러오므로 인터넷 연결이 필요합니다. `index.html`을 더블클릭해 `file://`로 열면 실행되지 않습니다.

## 수치 고치기

기획 수치는 모두 `src/config.js`에 있습니다. 숫자를 고치고 새로고침하면 반영됩니다.
`[사양]`은 기획서 값, `[조정]`은 손맛 때문에 바꾸거나 새로 정한 값입니다.

## 주소 옵션

| 옵션 | 내용 |
|---|---|
| `?debug` | 개발 패널: 웨이브 건너뛰기, 무적, 적 60기·탄 300발 부하 시험, 블룸·그림자 끄기, 판정 보기 |
| `?seed=7` | 등장 순서와 강화 후보를 고정(같은 상황을 되풀이해 볼 때) |
| `?q=low` | 화질을 정해 시작(`high`, `low`, `soft`). 정하지 않으면 데스크톱은 `high`, 휴대폰은 `low`, 그래픽 가속이 꺼진 브라우저는 `soft` |

`?debug&seed=7`처럼 이어 쓸 수 있습니다.

## 폴더

| 위치 | 내용 |
|---|---|
| `src/config.js` | 기획 수치 |
| `src/sim/` | 게임 규칙(화면과 분리되어 있음) |
| `src/view/` | three.js 화면, 모델, 효과 |
| `src/ui/` | HUD, 메뉴, 터치 조작 |
| `src/audio/` | 효과음 합성과 재생 |

## 외부 에셋

| 이름 | 버전 | 라이선스 | 불러오는 곳 |
|---|---|---|---|
| three.js | 0.188.0 | MIT | jsDelivr(npm `three`) |
| Black Han Sans | fontsource 6.0.0 | SIL OFL 1.1 | jsDelivr(npm `@fontsource/black-han-sans`) |
| IBM Plex Sans KR | fontsource 6.0.0 | SIL OFL 1.1 | jsDelivr(npm `@fontsource/ibm-plex-sans-kr`) |

모델, 텍스처, 효과음은 모두 코드로 만들었습니다.
