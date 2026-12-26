# 비 내리는 밤 — 제7구역 뒷골목

three.js로 만든 20초 길이의 SF 누아르 장면입니다. 끝나면 처음부터 다시 재생됩니다.

## 실행
빌드 과정은 없습니다. 이 폴더를 아무 정적 웹 서버로 열면 됩니다.
```
npx serve .        # 또는: python -m http.server
```
`index.html`을 열면 클릭 없이 바로 재생됩니다. ES 모듈을 쓰기 때문에 `file://`로 직접 열면 재생되지 않습니다.

디버그: `index.html?t=8.5`처럼 주소를 열면 해당 시점에서 화면이 멈춥니다.

## 연출 (20초)
- 0–6초: 물웅덩이 바로 위 낮은 시점. 젖은 바닥에 비친 네온 위로 장소 자막이 나옵니다.
- 6–11초: 비행차가 카메라 뒤에서 머리 위로 지나가고, 카메라가 고개를 들어 따라갑니다. 서치라이트가 빗줄기를 비춥니다.
- 11–20초: 시선이 다시 골목 끝으로 내려갑니다. 순찰선이 골목 입구로 들어와 서치라이트로 우산 쓴 사람을 비추고, 카메라가 천천히 다가갑니다. 마지막에 검은 화면으로 페이드되며 다시 시작합니다.

## 외부 라이브러리와 에셋 (모두 버전 고정 CDN)
| 항목 | 주소 | 라이선스 |
|---|---|---|
| three.js r160 (0.160.0) | https://cdn.jsdelivr.net/npm/three@0.160.0/ | MIT |
| Black Han Sans 폰트 (@fontsource 5.2.8) | https://cdn.jsdelivr.net/npm/@fontsource/black-han-sans@5.2.8/ | SIL Open Font License 1.1 (Zess Type) |
| Do Hyeon 폰트 (@fontsource 5.2.8) | https://cdn.jsdelivr.net/npm/@fontsource/do-hyeon@5.2.8/ | SIL Open Font License 1.1 (Woowahan Brothers) |

텍스처, 모델, 간판, 하늘, 비는 이미지 파일 없이 모두 코드(캔버스와 셰이더)로 만들었습니다.
