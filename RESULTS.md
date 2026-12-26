# 실행 결과 상세

[README](README.md)의 결과 요약을 자세히 풀어 둔 문서입니다. 아래 표는 `npm run site`가 [docs/results/index.json](docs/results/index.json)에서 다시 만듭니다. 결과물은 [갤러리](https://quasar2yh.github.io/design-skill-combo/)에서 직접 열어 볼 수 있습니다.

## GPT 비교 조건

GPT 파일럿(`--preset gpt-pilot`)은 GPT-6.1 Terra부터 GPT-6.3 Astra까지 5개 모델에서 기존 프롬프트 3개를 비교하는 30회 실행입니다. 2026-12-17에 첫 실행인 GPT-6.1 Terra의 다이어그램 기준선 1회가 끝난 뒤 Codex 사용 한도에 걸려, 남은 29회는 아직 돌리지 않았습니다. 한도로 멈춘 실행은 표와 평가에서 뺐습니다. 그래서 아직 GPT 모델끼리, 또는 GPT와 Claude를 비교해 결론을 내릴 수 없습니다.

두 CLI는 같은 과제와 고정 스킬 커밋을 쓰고, 각자의 도구와 스킬 실행 환경에서 결과를 생성합니다. `high`는 각 모델이 정한 설정값이라 같은 이름이어도 같은 양의 추론을 뜻하지 않습니다.

Codex의 `auto`는 설치한 스킬 중 필요한 것을 모델이 고릅니다. 표의 읽기 기록은 실행 로그에서 관측된 `SKILL.md` 읽기를 나타냅니다. 명시적으로 지정한 스킬이나 명령은 읽기 기록과 함께 표시합니다. Codex는 벽시계 시간과 토큰 사용량을 기록하고, 비용과 턴은 CLI에서 값을 제공하는 Claude Code 실행에 표시합니다.

<!-- RESULTS:START -->
## 실행 결과 표

실행 226회 · 성공 226회 · Claude Code 2.1.337, 2.1.351, 2.1.334, 2.1.341 · Codex CLI 0.178.0. 각 행에서 해당 실행의 메타데이터를 볼 수 있습니다. 비용은 토큰을 API 단가로 환산한 참고값입니다. 평가는 카테고리 기준표로 매긴 100점 만점 점수이고, †는 점수를 고정한 기준 예시, 대기는 아직 채점하지 않은 실행입니다.

### wireframe — 가상의 서비스 "모음(Moeum)"의 모바일 웹 와이어프레임 시안 3개를 만들어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/wireframe/wireframe__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 82.5 | 9/9 | 1.8분 | $0.40 | 2 | 12.8k | 1 |
| [baseline](docs/results/wireframe/wireframe__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 85.0 | 9/9 | 3.7분 | $0.82 | 4 | 27.0k | 1 |
| [baseline](docs/results/wireframe/wireframe__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 85.5 | 9/9 | 12.5분 | $2.39 | 22 | 65.3k | 1 |
| [baseline](docs/results/wireframe/wireframe__baseline__opus__xhigh/meta.json) | Opus 5.5 | xhigh | 성공 | – | 90.0 | 9/9 | 25.0분 | $5.83 | 31 | 173.4k | 1 |
| [baseline](docs/results/wireframe/wireframe__baseline__opus__max/meta.json) | Opus 5.5 | max | 성공 | – | 86.0 | 9/9 | 39.0분 | $7.68 | 40 | 269.4k | 4 |
| [baseline](docs/results/wireframe/wireframe__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 91.0 | 9/9 | 6.3분 | $0.90 | 22 | 50.0k | 1 |
| [baseline](docs/results/wireframe/wireframe__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 73.5† | 8/9 | 5.3분 | $0.07 | 7 | 81.4k | 3 |
| [auto](docs/results/wireframe/wireframe__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `plannotator-effective-html:html` | 94.0 | 9/9 | 11.0분 | $2.33 | 30 | 61.7k | 1 |
| [effective-html-wireframe](docs/results/wireframe/wireframe__effective-html-wireframe__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html-wireframe` | 94.0 | 9/9 | 11.4분 | $2.41 | 25 | 70.3k | 1 |
| [taste-skill](docs/results/wireframe/wireframe__taste-skill__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/taste-skill:taste-skill` | 86.5 | 9/9 | 13.3분 | $2.46 | 18 | 71.2k | 1 |

### diagram — 가상의 음식 배달 플랫폼 "한끼배달"에서 주문 한 건이 처리되는 전체 시스템 아키텍처를 하나의 복잡한 다이어그램으로 그려줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/diagram/diagram__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 67.0 | 9/10 | 3.8분 | $0.77 | 2 | 25.8k | 1 |
| [baseline #2](docs/results/diagram/diagram__baseline__opus__low__r2/meta.json) | Opus 5.5 | low | 성공 | – | 94.0 | 10/10 | 3.7분 | $0.95 | 8 | 24.6k | 1 |
| [baseline #3](docs/results/diagram/diagram__baseline__opus__low__r3/meta.json) | Opus 5.5 | low | 성공 | – | 90.0 | 9/10 | 3.6분 | $0.91 | 7 | 22.5k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 87.0 | 9/10 | 7.6분 | $1.56 | 8 | 49.6k | 1 |
| [baseline #2](docs/results/diagram/diagram__baseline__opus__medium__r2/meta.json) | Opus 5.5 | medium | 성공 | – | 94.0 | 10/10 | 4.5분 | $1.06 | 12 | 29.9k | 1 |
| [baseline #3](docs/results/diagram/diagram__baseline__opus__medium__r3/meta.json) | Opus 5.5 | medium | 성공 | – | 94.0 | 10/10 | 4.6분 | $0.98 | 9 | 28.8k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 91.0 | 10/10 | 18.0분 | $3.35 | 13 | 109.8k | 1 |
| [baseline #2](docs/results/diagram/diagram__baseline__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | – | 94.0 | 10/10 | 8.4분 | $2.21 | 23 | 59.2k | 1 |
| [baseline #3](docs/results/diagram/diagram__baseline__opus__high__r3/meta.json) | Opus 5.5 | high | 성공 | – | 91.0 | 10/10 | 7.2분 | $1.78 | 17 | 47.9k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__opus__xhigh/meta.json) | Opus 5.5 | xhigh | 성공 | – | 91.0 | 10/10 | 38.7분 | $6.63 | 19 | 250.8k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__opus__max/meta.json) | Opus 5.5 | max | 성공 | – | 81.0 | 10/10 | 62.1분 | $10.38 | 22 | 411.9k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 88.0† | 10/10 | 5.2분 | $0.63 | 13 | 37.2k | 1 |
| [baseline #2](docs/results/diagram/diagram__baseline__sonnet__high__r2/meta.json) | Sonnet 5.5 | high | 성공 | – | 91.0 | 10/10 | 3.5분 | $0.65 | 12 | 33.4k | 1 |
| [baseline #3](docs/results/diagram/diagram__baseline__sonnet__high__r3/meta.json) | Sonnet 5.5 | high | 성공 | – | 91.0 | 10/10 | 3.1분 | $0.54 | 10 | 29.3k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 80.0 | 9/10 | 7.1분 | $0.16 | 5 | 98.5k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__gpt-6.1-terra__high/meta.json) | gpt-6.1-terra | high | 성공 | – | 59.0† | 10/10 | 2.2분 | – | – | 6.9k | 1 |
| [auto](docs/results/diagram/diagram__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `diagram-design:diagram-design` | 79.0 | 10/10 | 15.1분 | $3.31 | 18 | 88.8k | 1 |
| [effective-html-diagram](docs/results/diagram/diagram__effective-html-diagram__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html-diagram` | 85.0 | 10/10 | 17.5분 | $3.65 | 17 | 109.8k | 1 |
| [archify](docs/results/diagram/diagram__archify__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/archify:archify` | 79.0 | 10/10 | 15.5분 | $2.94 | 27 | 75.6k | 1 |
| [diagram-design](docs/results/diagram/diagram__diagram-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 82.0 | 10/10 | 12.8분 | $2.99 | 22 | 73.2k | 1 |
| [diagram-design #2](docs/results/diagram/diagram__diagram-design__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 79.0 | 9/10 | 5.4분 | $1.68 | 13 | 35.3k | 1 |
| [diagram-design #3](docs/results/diagram/diagram__diagram-design__opus__high__r3/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 91.0 | 10/10 | 5.7분 | $1.78 | 17 | 37.3k | 1 |
| [visual-explainer](docs/results/diagram/diagram__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 82.0 | 10/10 | 16.6분 | $2.91 | 14 | 89.2k | 1 |

### prototype — 가상의 동네 물건 대여 서비스 "모음(Moeum)"의 '대여 요청' 흐름을 직접 눌러 볼 수 있는 모바일 프로토타입을 만들어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/prototype/prototype__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 83.5 | 6/6 | 2.3분 | $0.64 | 2 | 17.7k | 1 |
| [baseline](docs/results/prototype/prototype__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 79.0 | 6/6 | 4.0분 | $1.01 | 3 | 30.3k | 1 |
| [baseline](docs/results/prototype/prototype__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 91.0 | 6/6 | 9.6분 | $2.07 | 23 | 62.8k | 1 |
| [baseline](docs/results/prototype/prototype__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 89.0† | 6/6 | 4.6분 | $0.75 | 16 | 41.8k | 1 |
| [baseline](docs/results/prototype/prototype__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 84.5 | 6/6 | 7.5분 | $0.30 | 28 | 104.4k | 1 |
| [auto](docs/results/prototype/prototype__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `plannotator-effective-html:html` | 86.5 | 6/6 | 7.7분 | $1.60 | 21 | 45.1k | 1 |
| [effective-html-prototype](docs/results/prototype/prototype__effective-html-prototype__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html-prototype` | 91.0 | 6/6 | 13.8분 | $2.80 | 28 | 80.3k | 1 |
| [taste-skill](docs/results/prototype/prototype__taste-skill__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/taste-skill:taste-skill` | 91.0 | 6/6 | 26.9분 | $3.08 | 43 | 68.4k | 1 |

### landing — 가상의 동네 물건 대여 서비스 "모음(Moeum)"의 서비스 소개 랜딩 페이지를 만들어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/landing/landing__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 81.0 | 10/10 | 2.2분 | $0.49 | 2 | 15.9k | 1 |
| [baseline](docs/results/landing/landing__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 93.5 | 10/10 | 4.8분 | $1.13 | 14 | 34.7k | 1 |
| [baseline](docs/results/landing/landing__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 91.5 | 10/10 | 12.5분 | $2.80 | 39 | 76.1k | 1 |
| [baseline](docs/results/landing/landing__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 93.5† | 10/10 | 4.2분 | $0.74 | 29 | 40.9k | 1 |
| [baseline](docs/results/landing/landing__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 86.0 | 10/10 | 2.7분 | $0.03 | 5 | 41.6k | 1 |
| [auto](docs/results/landing/landing__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `taste-skill:taste-skill` | 79.5 | 10/10 | 57.3분 | $8.42 | 109 | 105.4k | 4 |
| [taste-skill](docs/results/landing/landing__taste-skill__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/taste-skill:taste-skill` | 84.0 | 10/10 | 96.5분 | $12.63 | 189 | 144.2k | 2 |
| [effective-html](docs/results/landing/landing__effective-html__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html` | 93.5 | 10/10 | 15.4분 | $2.95 | 41 | 73.3k | 1 |

### explainer — 가상의 음식 배달 플랫폼 "한끼배달"이 주문 하나에 라이더를 어떻게 배정하는지, 처음 보는 사람도 이해할 수 있게 한 페이지로 설명해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/explainer/explainer__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 86.5 | 9/10 | 1.4분 | $0.34 | 2 | 10.5k | 1 |
| [baseline](docs/results/explainer/explainer__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 98.0† | 10/10 | 4.6분 | $0.93 | 3 | 31.1k | 1 |
| [baseline](docs/results/explainer/explainer__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 98.0 | 10/10 | 9.9분 | $1.84 | 17 | 54.7k | 1 |
| [baseline](docs/results/explainer/explainer__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 98.0 | 9/10 | 2.5분 | $0.44 | 14 | 24.6k | 1 |
| [baseline](docs/results/explainer/explainer__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 93.0 | 10/10 | 2.6분 | $0.03 | 3 | 39.0k | 1 |
| [auto](docs/results/explainer/explainer__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `archify:archify` | 100.0 | 10/10 | 8.5분 | $1.92 | 18 | 50.9k | 1 |
| [archify](docs/results/explainer/explainer__archify__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/archify:archify` | 77.0† | 10/10 | 3.1분 | $0.75 | 12 | 16.0k | 1 |
| [visual-explainer](docs/results/explainer/explainer__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 98.5 | 9/10 | 15.8분 | $3.07 | 21 | 92.0k | 1 |
| [effective-html](docs/results/explainer/explainer__effective-html__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html` | 97.5 | 10/10 | 14.6분 | $2.60 | 30 | 73.1k | 1 |

### mermaid-redraw — 작업 폴더의 order-flow.mmd는 팀 위키에 있던 주문 처리 흐름도(Mermaid)야. 발표 자료에 넣을 수 있게 읽기 쉬운 다이어그램으로 다시 그려줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/mermaid-redraw/mermaid-redraw__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 75.0 | 8/8 | 0.6분 | $0.16 | 4 | 3.7k | 1 |
| [baseline](docs/results/mermaid-redraw/mermaid-redraw__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 92.0 | 8/8 | 6.0분 | $1.21 | 10 | 36.7k | 1 |
| [baseline](docs/results/mermaid-redraw/mermaid-redraw__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 94.0 | 8/8 | 13.7분 | $2.52 | 11 | 80.8k | 1 |
| [baseline](docs/results/mermaid-redraw/mermaid-redraw__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 88.0 | 8/8 | 2.7분 | $0.43 | 9 | 23.6k | 1 |
| [baseline](docs/results/mermaid-redraw/mermaid-redraw__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 88.0 | 8/8 | 5.5분 | $0.06 | 12 | 67.2k | 1 |
| [auto](docs/results/mermaid-redraw/mermaid-redraw__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `diagram-design:import-mermaid` | 84.0 | 8/8 | 12.3분 | $2.76 | 26 | 68.5k | 1 |
| [archify](docs/results/mermaid-redraw/mermaid-redraw__archify__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/archify:archify` | 82.0 | 8/8 | 9.2분 | $1.86 | 23 | 39.6k | 1 |
| [visual-explainer](docs/results/mermaid-redraw/mermaid-redraw__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 78.0 | 8/8 | 16.1분 | $2.66 | 21 | 73.0k | 1 |
| [diagram-design-import-mermaid](docs/results/mermaid-redraw/mermaid-redraw__diagram-design-import-mermaid__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:import-mermaid` | 91.0† | 8/8 | 12.8분 | $2.85 | 22 | 70.0k | 1 |

### repo-diagram — 작업 폴더에 있는 코드 저장소를 읽고, 프롬프트 하나가 실행되어 웹 갤러리에서 결과를 볼 수 있게 되기까지의 구조와 데이터 흐름을 다이어그램으로 그려줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/repo-diagram/repo-diagram__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 76.0 | 10/10 | 1.7분 | $0.59 | 6 | 12.3k | 1 |
| [baseline](docs/results/repo-diagram/repo-diagram__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 82.0 | 10/10 | 5.5분 | $1.48 | 20 | 37.0k | 1 |
| [baseline](docs/results/repo-diagram/repo-diagram__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 81.0 | 10/10 | 12.5분 | $2.88 | 16 | 78.0k | 1 |
| [baseline](docs/results/repo-diagram/repo-diagram__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 82.0 | 10/10 | 3.0분 | $0.68 | 15 | 28.8k | 1 |
| [baseline](docs/results/repo-diagram/repo-diagram__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 83.0 | 10/10 | 2.9분 | $0.04 | 19 | 40.8k | 1 |
| [auto](docs/results/repo-diagram/repo-diagram__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | 선택 안 함 | 81.0 | 10/10 | 17.3분 | $4.19 | 51 | 105.4k | 1 |
| [archify](docs/results/repo-diagram/repo-diagram__archify__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/archify:archify` | 75.0 | 8/10 | 12.0분 | $2.69 | 32 | 48.5k | 1 |
| [diagram-design](docs/results/repo-diagram/repo-diagram__diagram-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 85.0 | 10/10 | 11.9분 | $3.35 | 29 | 72.9k | 1 |
| [visual-explainer](docs/results/repo-diagram/repo-diagram__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 84.0 | 10/10 | 13.6분 | $3.16 | 22 | 79.4k | 1 |

### data-chart — 가상의 음식 배달 플랫폼 "한끼배달"의 2026년 11월 정산 데이터로, 고객이 낸 돈이 어디로 나뉘어 가는지 보여주는 차트 페이지를 만들어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/data-chart/data-chart__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 83.5† | 7/7 | 0.9분 | $0.23 | 2 | 6.7k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 89.5 | 7/7 | 1.8분 | $0.41 | 3 | 12.8k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 89.5 | 7/7 | 3.6분 | $0.86 | 7 | 23.3k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 94.0 | 7/7 | 1.3분 | $0.23 | 4 | 13.1k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 82.0 | 7/7 | 2.5분 | $0.03 | 10 | 33.2k | 1 |
| [auto](docs/results/data-chart/data-chart__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `plannotator-effective-html:html` | 94.0 | 7/7 | 6.0분 | $1.34 | 15 | 36.2k | 1 |
| [diagram-design](docs/results/data-chart/data-chart__diagram-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 91.0 | 7/7 | 6.7분 | $1.85 | 17 | 37.3k | 1 |
| [visual-explainer](docs/results/data-chart/data-chart__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 100.0† | 7/7 | 7.9분 | $1.51 | 16 | 44.2k | 1 |
| [effective-html](docs/results/data-chart/data-chart__effective-html__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html` | 94.0 | 7/7 | 5.6분 | $1.18 | 14 | 32.5k | 1 |

### slides-lesson-brief — 중학교 2학년 과학 수업에서 쓸 "광합성" 슬라이드를 만들어줘. 수업은 45분이고, 목표는 학생들이 광합성의 재료와 결과물을 말하고 빛이 왜 필요한지 설명할 수 있게 되는 거야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-lesson-brief/slides-lesson-brief__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 83.5 | 7/7 | 1.1분 | $0.36 | 2 | 7.3k | 1 |
| [baseline](docs/results/slides-lesson-brief/slides-lesson-brief__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 94.0 | 7/7 | 2.9분 | $0.62 | 3 | 20.2k | 1 |
| [baseline](docs/results/slides-lesson-brief/slides-lesson-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 97.5 | 7/7 | 11.0분 | $2.57 | 26 | 67.8k | 1 |
| [baseline](docs/results/slides-lesson-brief/slides-lesson-brief__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 95.5 | 7/7 | 10.1분 | $1.48 | 26 | 78.3k | 1 |
| [baseline](docs/results/slides-lesson-brief/slides-lesson-brief__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 85.0 | 7/7 | 2.4분 | $0.03 | 3 | 34.8k | 1 |
| [auto-slides](docs/results/slides-lesson-brief/slides-lesson-brief__auto-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `visual-explainer:generate-slides` | 98.5 | 7/7 | 11.8분 | $2.97 | 28 | 75.3k | 1 |
| [frontend-slides](docs/results/slides-lesson-brief/slides-lesson-brief__frontend-slides__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/frontend-slides:frontend-slides` | 85.5 | 7/7 | 2.5분 | $0.63 | 3 | 17.4k | 1 |
| [frontend-slides](docs/results/slides-lesson-brief/slides-lesson-brief__frontend-slides__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/frontend-slides:frontend-slides` | 95.0 | 7/7 | 6.3분 | $1.72 | 19 | 38.3k | 1 |
| [frontend-slides](docs/results/slides-lesson-brief/slides-lesson-brief__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 94.0 | 7/7 | 11.6분 | $2.80 | 35 | 73.4k | 1 |
| [frontend-slides](docs/results/slides-lesson-brief/slides-lesson-brief__frontend-slides__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 92.5 | 7/7 | 12.2분 | $1.68 | 32 | 85.7k | 1 |
| [frontend-slides](docs/results/slides-lesson-brief/slides-lesson-brief__frontend-slides__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 93.5 | 7/7 | 4.9분 | $0.15 | 32 | 69.0k | 1 |
| [huashu-design](docs/results/slides-lesson-brief/slides-lesson-brief__huashu-design__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/huashu-design:huashu-design` | 90.0 | 7/7 | 2.4분 | $0.59 | 4 | 16.1k | 1 |
| [huashu-design](docs/results/slides-lesson-brief/slides-lesson-brief__huashu-design__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/huashu-design:huashu-design` | 95.0 | 7/7 | 24.1분 | $2.59 | 44 | 53.5k | 1 |
| [huashu-design](docs/results/slides-lesson-brief/slides-lesson-brief__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 97.5 | 7/7 | 12.6분 | $3.15 | 45 | 75.6k | 1 |
| [huashu-design](docs/results/slides-lesson-brief/slides-lesson-brief__huashu-design__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/huashu-design:huashu-design` | 98.5 | 7/7 | 12.5분 | $1.75 | 32 | 88.1k | 1 |
| [huashu-design](docs/results/slides-lesson-brief/slides-lesson-brief__huashu-design__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/huashu-design:huashu-design` | 92.0 | 7/7 | 4.4분 | $0.13 | 22 | 59.0k | 1 |
| [html-ppt](docs/results/slides-lesson-brief/slides-lesson-brief__html-ppt__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/html-ppt:html-ppt` | 98.5 | 7/7 | 11.4분 | $2.97 | 28 | 74.2k | 1 |
| [visual-explainer-slides](docs/results/slides-lesson-brief/slides-lesson-brief__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` ↳ `visual-explainer:visual-explainer` | 98.5 | 7/7 | 11.4분 | $2.56 | 21 | 74.2k | 1 |

### slides-earnings-full — 가상의 음식 배달 플랫폼 "한끼배달"이 2027년 1월 전사 타운홀에서 발표할 "2026년 하반기 실적과 2027년 계획" 슬라이드를 아래 원고로 만들어줘. 청중은 개발 · 영업 · 운영 직원 300명이고, 발표는 15분이야. 목표는 직원들이 하반기의 성과와 문제를 같은 숫자로 이해하고 2027년 우선순위에 공감하는 거야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-earnings-full/slides-earnings-full__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 93.5 | 9/9 | 1.6분 | $0.37 | 6 | 10.8k | 1 |
| [baseline](docs/results/slides-earnings-full/slides-earnings-full__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 88.0 | 9/9 | 2.7분 | $0.62 | 4 | 20.0k | 1 |
| [baseline](docs/results/slides-earnings-full/slides-earnings-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 96.0 | 9/9 | 5.5분 | $1.43 | 19 | 37.7k | 1 |
| [baseline](docs/results/slides-earnings-full/slides-earnings-full__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 85.5 | 9/9 | 7.0분 | $1.02 | 27 | 55.9k | 1 |
| [baseline](docs/results/slides-earnings-full/slides-earnings-full__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 81.5 | 9/9 | 3.9분 | $0.04 | 4 | 55.8k | 1 |
| [auto-slides](docs/results/slides-earnings-full/slides-earnings-full__auto-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | 선택 안 함 | 87.0 | 9/9 | 5.9분 | $1.62 | 26 | 39.2k | 1 |
| [frontend-slides](docs/results/slides-earnings-full/slides-earnings-full__frontend-slides__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/frontend-slides:frontend-slides` | 88.0 | 9/9 | 1.9분 | $0.58 | 3 | 15.1k | 1 |
| [frontend-slides](docs/results/slides-earnings-full/slides-earnings-full__frontend-slides__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/frontend-slides:frontend-slides` | 89.5 | 9/9 | 6.9분 | $2.03 | 24 | 47.9k | 1 |
| [frontend-slides](docs/results/slides-earnings-full/slides-earnings-full__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 95.0 | 9/9 | 7.8분 | $2.20 | 26 | 52.5k | 1 |
| [frontend-slides](docs/results/slides-earnings-full/slides-earnings-full__frontend-slides__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 95.0 | 9/9 | 15.5분 | $1.55 | 30 | 76.6k | 1 |
| [frontend-slides](docs/results/slides-earnings-full/slides-earnings-full__frontend-slides__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 83.0 | 9/9 | 7.3분 | $0.24 | 29 | 91.1k | 1 |
| [huashu-design](docs/results/slides-earnings-full/slides-earnings-full__huashu-design__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/huashu-design:huashu-design` | 88.5 | 9/9 | 1.7분 | $0.51 | 6 | 12.5k | 1 |
| [huashu-design](docs/results/slides-earnings-full/slides-earnings-full__huashu-design__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/huashu-design:huashu-design` | 89.5 | 9/9 | 8.0분 | $2.12 | 34 | 44.5k | 2 |
| [huashu-design](docs/results/slides-earnings-full/slides-earnings-full__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 92.0 | 9/9 | 8.8분 | $2.07 | 27 | 50.4k | 1 |
| [huashu-design](docs/results/slides-earnings-full/slides-earnings-full__huashu-design__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/huashu-design:huashu-design` | 84.0 | 9/9 | 8.9분 | $1.38 | 35 | 65.0k | 1 |
| [huashu-design](docs/results/slides-earnings-full/slides-earnings-full__huashu-design__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/huashu-design:huashu-design` | 82.0 | 9/9 | 4.5분 | $0.10 | 25 | 56.2k | 1 |
| [html-ppt](docs/results/slides-earnings-full/slides-earnings-full__html-ppt__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/html-ppt:html-ppt` | 88.5 | 9/9 | 10.7분 | $3.28 | 44 | 70.5k | 1 |
| [visual-explainer-slides](docs/results/slides-earnings-full/slides-earnings-full__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` | 95.0 | 9/9 | 11.3분 | $3.13 | 32 | 76.4k | 1 |

### slides-lesson-full — 중학교 2학년 과학 수업에서 쓸 "광합성" 슬라이드를 아래 수업 원고로 만들어줘. 수업은 45분이고, 학습 목표는 두 가지야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-lesson-full/slides-lesson-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 90.0 | 9/9 | 8.4분 | $2.30 | 25 | 56.4k | 1 |
| [frontend-slides](docs/results/slides-lesson-full/slides-lesson-full__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 81.0 | 9/9 | 12.8분 | $3.23 | 26 | 84.3k | 1 |
| [huashu-design](docs/results/slides-lesson-full/slides-lesson-full__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 88.0 | 9/9 | 12.3분 | $3.25 | 39 | 73.7k | 1 |
| [visual-explainer-slides](docs/results/slides-lesson-full/slides-lesson-full__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` | 85.5 | 9/9 | 14.0분 | $3.23 | 20 | 92.7k | 1 |

### slides-earnings-brief — 가상의 음식 배달 플랫폼 "한끼배달"이 2027년 1월 전사 타운홀에서 발표할 "2026년 하반기 실적과 2027년 계획" 슬라이드를 만들어줘. 청중은 개발 · 영업 · 운영 직원 300명이고, 발표는 15분이야. 목표는 직원들이 하반기의 성과와 문제를 같은 숫자로 이해하고 2027년 우선순위에 공감하는 거야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-earnings-brief/slides-earnings-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 98.5 | 6/6 | 10.1분 | $2.30 | 17 | 67.7k | 1 |
| [frontend-slides](docs/results/slides-earnings-brief/slides-earnings-brief__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 98.5 | 6/6 | 11.6분 | $2.80 | 21 | 76.4k | 1 |
| [huashu-design](docs/results/slides-earnings-brief/slides-earnings-brief__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 96.0 | 6/6 | 11.7분 | $2.56 | 30 | 63.9k | 1 |
| [visual-explainer-slides](docs/results/slides-earnings-brief/slides-earnings-brief__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` ↳ `visual-explainer:visual-explainer` | 96.0 | 6/6 | 13.2분 | $2.98 | 21 | 89.1k | 1 |

### slides-proposal-brief — 가상의 음식 배달 플랫폼 "한끼배달"이 직원 600명 규모의 IT 기업 인사팀에 사내 식대 서비스 "한끼배달 비즈니스" 도입을 제안하는 슬라이드를 만들어줘. 발표는 20분 미팅 안에서 하고, 목표는 인사팀이 한 팀 시범 운영에 동의하는 거야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 89.5 | 6/6 | 1.5분 | $0.33 | 4 | 10.1k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 95.5 | 6/6 | 3.8분 | $0.90 | 13 | 26.2k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 98.0 | 6/6 | 7.7분 | $1.80 | 15 | 51.8k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 98.0 | 6/6 | 10.7분 | $1.62 | 27 | 87.7k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 89.5 | 6/6 | 3.7분 | $0.04 | 4 | 52.5k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/frontend-slides:frontend-slides` | 92.5 | 6/6 | 2.1분 | $0.57 | 3 | 15.0k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/frontend-slides:frontend-slides` | 96.0 | 6/6 | 7.0분 | $1.60 | 20 | 42.1k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 98.0 | 6/6 | 11.3분 | $2.59 | 27 | 69.0k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 95.5 | 6/6 | 10.1분 | $1.52 | 33 | 74.7k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 93.5 | 6/6 | 5.5분 | $0.20 | 29 | 74.7k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/huashu-design:huashu-design` | 90.5 | 6/6 | 1.7분 | $0.45 | 2 | 11.9k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/huashu-design:huashu-design` | 97.0 | 5/6 | 5.6분 | $1.47 | 19 | 34.5k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 97.0 | 6/6 | 16.2분 | $4.09 | 73 | 78.2k | 2 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/huashu-design:huashu-design` | 96.0 | 6/6 | 12.9분 | $1.65 | 33 | 81.9k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/huashu-design:huashu-design` | 92.5 | 6/6 | 8.3분 | $0.14 | 20 | 70.7k | 1 |
| [visual-explainer-slides](docs/results/slides-proposal-brief/slides-proposal-brief__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` ↳ `visual-explainer:visual-explainer` | 98.0 | 6/6 | 13.7분 | $3.21 | 34 | 90.7k | 1 |

### slides-proposal-full — 가상의 음식 배달 플랫폼 "한끼배달"이 가상의 IT 기업 "노을소프트" 인사팀에 사내 식대 서비스 "한끼배달 비즈니스" 도입을 제안하는 슬라이드를 아래 원고로 만들어줘. 발표는 20분 미팅 안에서 하고, 목표는 노을소프트 인사팀이 한 팀 시범 운영에 동의하는 거야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-proposal-full/slides-proposal-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 90.0 | 9/9 | 4.9분 | $1.34 | 20 | 33.0k | 1 |
| [frontend-slides](docs/results/slides-proposal-full/slides-proposal-full__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 89.0 | 9/9 | 8.9분 | $2.34 | 23 | 59.5k | 1 |
| [huashu-design](docs/results/slides-proposal-full/slides-proposal-full__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 94.0 | 9/9 | 9.5분 | $2.76 | 51 | 55.3k | 1 |
| [visual-explainer-slides](docs/results/slides-proposal-full/slides-proposal-full__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` | 90.5 | 9/9 | 10.7분 | $2.68 | 30 | 70.0k | 1 |

### slides-trend-brief — 가상의 음식 배달 플랫폼 "한끼배달"의 경영진 전략 회의에서 발표할 "2026년 음식 배달 · 퀵커머스 업계 주요 트렌드" 리포트 슬라이드를 만들어줘. 목표는 경영진이 2027년에 어디에 투자할지 정하는 데 쓸 근거를 얻는 거야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-trend-brief/slides-trend-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 89.5 | 5/5 | 7.3분 | $2.11 | 34 | 46.9k | 1 |
| [frontend-slides](docs/results/slides-trend-brief/slides-trend-brief__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 95.5 | 5/5 | 11.4분 | $3.22 | 41 | 69.6k | 1 |
| [huashu-design](docs/results/slides-trend-brief/slides-trend-brief__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 89.5 | 5/5 | 16.5분 | $4.85 | 81 | 82.9k | 2 |
| [visual-explainer-slides](docs/results/slides-trend-brief/slides-trend-brief__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` ↳ `visual-explainer:visual-explainer` | 91.0 | 5/5 | 13.3분 | $3.96 | 64 | 82.6k | 1 |

### slides-trend-full — 가상의 음식 배달 플랫폼 "한끼배달"의 경영진 전략 회의에서 발표할 "2026년 음식 배달 · 퀵커머스 업계 주요 트렌드" 리포트 슬라이드를 아래 시장 조사 원고로 만들어줘. 목표는 경영진이 2027년에 어디에 투자할지 정하는 데 쓸 근거를 얻는 거야. 원고의 조사 기관, 회사, 숫자는 모두 가상이야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-trend-full/slides-trend-full__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 85.0 | 9/9 | 1.5분 | $0.37 | 4 | 11.0k | 1 |
| [baseline](docs/results/slides-trend-full/slides-trend-full__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 87.5 | 9/9 | 3.4분 | $1.01 | 19 | 23.0k | 1 |
| [baseline](docs/results/slides-trend-full/slides-trend-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 87.5 | 9/9 | 6.1분 | $1.44 | 22 | 41.4k | 1 |
| [baseline](docs/results/slides-trend-full/slides-trend-full__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 92.0 | 9/9 | 5.5분 | $0.90 | 22 | 44.5k | 1 |
| [baseline](docs/results/slides-trend-full/slides-trend-full__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 81.5 | 9/9 | 3.9분 | $0.05 | 13 | 54.5k | 1 |
| [frontend-slides](docs/results/slides-trend-full/slides-trend-full__frontend-slides__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/frontend-slides:frontend-slides` | 86.0 | 9/9 | 1.9분 | $0.57 | 3 | 14.5k | 1 |
| [frontend-slides](docs/results/slides-trend-full/slides-trend-full__frontend-slides__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/frontend-slides:frontend-slides` | 86.5 | 9/9 | 5.8분 | $1.52 | 22 | 38.5k | 1 |
| [frontend-slides](docs/results/slides-trend-full/slides-trend-full__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 88.5 | 9/9 | 10.0분 | $2.40 | 25 | 59.7k | 1 |
| [frontend-slides](docs/results/slides-trend-full/slides-trend-full__frontend-slides__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 91.5 | 9/9 | 9.7분 | $1.44 | 26 | 73.5k | 1 |
| [frontend-slides](docs/results/slides-trend-full/slides-trend-full__frontend-slides__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 78.5 | 9/9 | 7.7분 | $0.36 | 27 | 101.7k | 1 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/huashu-design:huashu-design` | 83.5 | 9/9 | 1.6분 | $0.48 | 4 | 11.7k | 1 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/huashu-design:huashu-design` | 91.0 | 9/9 | 6.9분 | $1.88 | 33 | 38.4k | 2 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 91.0 | 9/9 | 9.8분 | $2.45 | 37 | 53.5k | 2 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/huashu-design:huashu-design` | 86.5 | 9/9 | 9.9분 | $1.49 | 31 | 70.8k | 2 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/huashu-design:huashu-design` | 80.5 | 9/9 | 5.0분 | $0.12 | 31 | 58.0k | 1 |
| [visual-explainer-slides](docs/results/slides-trend-full/slides-trend-full__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` | 85.0 | 9/9 | 9.7분 | $2.26 | 13 | 67.3k | 1 |

### game-runner-brief — 달빛이 비치는 숲길을 여우 정령이 끝없이 달리는 3D 러너 게임을 만들어줘. 쓰러진 나무와 가시덤불을 피하고, 길 위에 떠 있는 반딧불을 모아 점수를 올리는 게임이야. 달릴수록 점점 빨라져. 조작과 세부 규칙은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-runner-brief/game-runner-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 87.5 | 5/5 | 14.3분 | $2.84 | 38 | 77.4k | 1 |
| [threejs-skills](docs/results/game-runner-brief/game-runner-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` | 85.5 | 5/5 | 17.7분 | $3.59 | 37 | 95.2k | 1 |
| [threejs-graphics](docs/results/game-runner-brief/game-runner-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 87.5 | 5/5 | 19.9분 | $4.47 | 58 | 107.8k | 1 |
| [threejs-game-skills](docs/results/game-runner-brief/game-runner-brief__threejs-game-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-game-skills:threejs-game-director` ↳ `threejs-game-skills:threejs-gameplay-systems` | 87.5 | 5/5 | 33.2분 | $5.53 | 76 | 125.9k | 3 |
| [awesome-gamedev](docs/results/game-runner-brief/game-runner-brief__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 87.5 | 5/5 | 19.4분 | $4.04 | 47 | 98.9k | 1 |

### game-shooter-full — 아래 기획서대로 3D 탑다운 슈터의 첫 플레이어블 빌드를 만들어줘. 나는 이 게임의 기획자이고, 이 문서는 개발에 넘기는 1차 사양이야. 수치는 출발점이니 손맛을 위해 조금 조정해도 되지만, 바꿨다면 마지막 답변에 무엇을 왜 바꿨는지 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-shooter-full/game-shooter-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 85.5 | 14/14 | 29.8분 | $4.37 | 63 | 123.7k | 1 |
| [threejs-skills](docs/results/game-shooter-full/game-shooter-full__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` | 87.5 | 14/14 | 38.4분 | $5.31 | 69 | 123.4k | 1 |
| [threejs-graphics](docs/results/game-shooter-full/game-shooter-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-procedural-vfx` | 90.0 | 14/14 | 43.1분 | $8.41 | 104 | 203.2k | 1 |
| [threejs-game-skills](docs/results/game-shooter-full/game-shooter-full__threejs-game-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-game-skills:threejs-game-director` | 87.5 | 14/14 | 43.9분 | $8.88 | 90 | 190.2k | 2 |
| [awesome-gamedev](docs/results/game-shooter-full/game-shooter-full__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 87.5 | 14/14 | 32.2분 | $6.42 | 64 | 153.8k | 1 |

### scene-dragon-brief — 구름 위로 솟은 산꼭대기에서 천 년 동안 잠들어 있던 용이 깨어나는 장면을 만들어줘. 해가 떠오르면 용이 눈을 뜨고, 날개를 펴고, 하늘로 날아올라. 장엄하고 영화 같은 분위기면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-dragon-brief/scene-dragon-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 80.0 | – | 36.0분 | $7.62 | 113 | 186.6k | 1 |
| [threejs-skills](docs/results/scene-dragon-brief/scene-dragon-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` | 80.0 | – | 31.7분 | $7.42 | 83 | 174.0k | 1 |
| [threejs-graphics](docs/results/scene-dragon-brief/scene-dragon-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-volumetric-clouds` ↳ `threejs-graphics:threejs-terrain-and-landscapes` ↳ `threejs-graphics:threejs-camera-direction` | 88.5 | – | 42.8분 | $11.08 | 104 | 225.1k | 1 |
| [threejs-cinematic](docs/results/scene-dragon-brief/scene-dragon-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 87.0 | – | 44.7분 | $12.36 | 118 | 224.1k | 1 |

### scene-temple-full — 아래 연출 콘티대로 20초짜리 실시간 3D 원테이크 장면을 만들어줘. 나는 이 장면의 연출자이고, 이 문서는 촬영과 조명 팀에 넘기는 카메라 동선표야. 시간과 렌즈 값은 지켜 주고, 화면이 더 좋아지는 작은 조정은 해도 되지만 바꿨다면 마지막 답변에 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-temple-full/scene-temple-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 88.5 | – | 39.3분 | $7.83 | 54 | 229.6k | 1 |
| [threejs-skills](docs/results/scene-temple-full/scene-temple-full__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | 83.0 | – | 46.4분 | $11.44 | 120 | 259.9k | 1 |
| [threejs-graphics](docs/results/scene-temple-full/scene-temple-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-camera-direction` | 83.0 | – | 56.2분 | $12.27 | 105 | 300.7k | 1 |
| [threejs-cinematic](docs/results/scene-temple-full/scene-temple-full__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 83.0 | – | 49.0분 | $10.00 | 76 | 231.1k | 1 |

### game-runner-full — 아래 기획서대로 3D 러너 게임의 첫 플레이어블 빌드를 만들어줘. 나는 이 게임의 기획자이고, 이 문서는 개발에 넘기는 1차 사양이야. 수치는 출발점이니 손맛을 위해 조금 조정해도 되지만, 바꿨다면 마지막 답변에 무엇을 왜 바꿨는지 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-runner-full/game-runner-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 87.5 | 12/12 | 16.5분 | $3.38 | 56 | 96.1k | 1 |
| [threejs-graphics](docs/results/game-runner-full/game-runner-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-bloom` | 87.5 | 12/12 | 23.6분 | $4.93 | 51 | 132.7k | 1 |
| [awesome-gamedev](docs/results/game-runner-full/game-runner-full__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 87.5 | 12/12 | 34.9분 | $5.61 | 61 | 141.6k | 1 |

### game-shooter-brief — 고장 난 우주정거장 갑판에서 몰려드는 폭주 드론 떼를 3분 동안 막아 내는 3D 탑다운 슈터 게임을 만들어줘. 위에서 내려다보는 시점으로 움직이며 쏘고, 시간이 지날수록 드론이 더 많고 강해져. 조작과 세부 규칙은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-shooter-brief/game-shooter-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 85.5 | 5/5 | 19.1분 | $4.32 | 39 | 126.3k | 1 |
| [threejs-graphics](docs/results/game-shooter-brief/game-shooter-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-procedural-vfx` | 88.0 | 5/5 | 43.6분 | $6.72 | 70 | 153.1k | 1 |
| [awesome-gamedev](docs/results/game-shooter-brief/game-shooter-brief__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 92.5 | 5/5 | 24.5분 | $5.03 | 46 | 130.0k | 1 |

### game-siege-brief — 중세 성을 투석기로 공격하는 3D 물리 퍼즐 게임을 만들어줘. 정해진 개수의 돌을 던져 성탑을 무너뜨리고, 탑 위의 깃발을 땅에 떨어뜨리면 스테이지를 깨. 스테이지는 몇 개 있으면 좋겠어. 조작과 세부 규칙은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-siege-brief/game-siege-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 83.5 | 5/5 | 13.8분 | $2.62 | 51 | 73.4k | 1 |
| [threejs-graphics](docs/results/game-siege-brief/game-siege-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 82.0 | 5/5 | 47.3분 | $8.26 | 92 | 175.6k | 1 |
| [awesome-gamedev](docs/results/game-siege-brief/game-siege-brief__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 83.5 | 5/5 | 32.2분 | $5.31 | 84 | 109.5k | 1 |

### game-siege-full — 아래 기획서대로 3D 물리 퍼즐 게임의 첫 플레이어블 빌드를 만들어줘. 나는 이 게임의 기획자이고, 이 문서는 개발에 넘기는 1차 사양이야. 수치는 출발점이니 손맛을 위해 조금 조정해도 되지만, 바꿨다면 마지막 답변에 무엇을 왜 바꿨는지 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-siege-full/game-siege-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 79.0 | 10/10 | 38.5분 | $9.32 | 101 | 208.7k | 1 |
| [threejs-graphics](docs/results/game-siege-full/game-siege-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 81.5 | 10/10 | 39.5분 | $9.24 | 125 | 205.3k | 1 |
| [awesome-gamedev](docs/results/game-siege-full/game-siege-full__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 75.5 | 10/10 | 35.0분 | $8.70 | 84 | 186.5k | 1 |

### scene-dragon-full — 아래 연출 콘티대로 20초짜리 실시간 3D 장면을 만들어줘. 나는 이 장면의 연출자이고, 이 문서는 촬영과 조명 팀에 넘기는 숏 리스트야. 시간과 렌즈 값은 지켜 주고, 화면이 더 좋아지는 작은 조정은 해도 되지만 바꿨다면 마지막 답변에 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-dragon-full/scene-dragon-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 83.0 | – | 47.3분 | $11.51 | 91 | 272.4k | 1 |
| [threejs-graphics](docs/results/scene-dragon-full/scene-dragon-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 86.0 | – | 50.5분 | $11.32 | 140 | 248.3k | 1 |

### scene-chilseok-brief — 칠석 밤, 까치와 까마귀가 은하수 위에 다리를 놓고 견우와 직녀가 그 다리 위에서 일 년 만에 만나는 장면을 만들어줘. 우리 옛이야기다운 분위기면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-chilseok-brief/scene-chilseok-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 85.5 | – | 19.6분 | $3.80 | 71 | 104.0k | 1 |
| [threejs-graphics](docs/results/scene-chilseok-brief/scene-chilseok-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-camera-direction` ↳ `threejs-graphics:threejs-bloom` | 82.5 | – | 20.4분 | $4.23 | 41 | 114.7k | 1 |
| [threejs-cinematic](docs/results/scene-chilseok-brief/scene-chilseok-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 80.0 | – | 18.5분 | $4.10 | 46 | 106.3k | 1 |

### scene-chilseok-full — 아래 연출 콘티대로 20초짜리 실시간 3D 장면을 만들어줘. 나는 이 장면의 연출자이고, 이 문서는 아트와 촬영 팀에 넘기는 숏 리스트야. 시간과 렌즈 값은 지켜 주고, 화면이 더 좋아지는 작은 조정은 해도 되지만 바꿨다면 마지막 답변에 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-chilseok-full/scene-chilseok-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 80.0 | – | 37.5분 | $8.95 | 84 | 217.1k | 1 |
| [threejs-graphics](docs/results/scene-chilseok-full/scene-chilseok-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 77.0 | – | 39.9분 | $9.72 | 151 | 219.9k | 1 |
| [threejs-cinematic](docs/results/scene-chilseok-full/scene-chilseok-full__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 74.5 | – | 53.3분 | $11.78 | 97 | 249.8k | 1 |

### scene-temple-brief — 밀림 속 고대 신전 입구에서 안쪽 보물실까지 카메라가 한 번도 끊기지 않고 들어가는 원테이크 장면을 만들어줘. 긴장감 있게 들어가다가 보물을 비추며 끝나. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-temple-brief/scene-temple-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 85.5 | – | 22.8분 | $4.17 | 32 | 124.1k | 1 |
| [threejs-graphics](docs/results/scene-temple-brief/scene-temple-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-camera-direction` ↳ `threejs-graphics:threejs-procedural-architecture` ↳ `threejs-graphics:threejs-procedural-vegetation` ↳ `threejs-graphics:threejs-lighting-and-gi` | 84.0 | – | 39.3분 | $9.94 | 145 | 212.0k | 1 |
| [threejs-cinematic](docs/results/scene-temple-brief/scene-temple-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 84.0 | – | 37.9분 | $9.86 | 94 | 210.4k | 1 |

### scene-neon-brief — 비가 내리는 밤, 네온 간판이 빽빽한 미래 도시의 뒷골목 장면을 만들어줘. 젖은 바닥에 네온이 비치고, 머리 위로 비행 차량이 지나가. 쓸쓸하고 어두운 SF 누아르 분위기면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-neon-brief/scene-neon-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 85.5 | – | 19.6분 | $4.36 | 54 | 113.5k | 1 |
| [threejs-skills](docs/results/scene-neon-brief/scene-neon-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | 80.0 | – | 14.9분 | $3.07 | 30 | 85.7k | 1 |
| [threejs-graphics](docs/results/scene-neon-brief/scene-neon-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-precipitation-surfaces` ↳ `threejs-graphics:threejs-lighting-and-gi` | 40.5 | – | 23.1분 | $5.40 | 62 | 130.9k | 1 |
| [threejs-cinematic](docs/results/scene-neon-brief/scene-neon-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 84.0 | – | 23.1분 | $5.14 | 47 | 130.8k | 1 |

### scene-earbuds-brief — 새로 나오는 무선 이어폰 "결 버즈 2"의 20초짜리 제품 광고 장면을 만들어줘. 어두운 스튜디오에서 제품이 빛을 받으며 돌고, 고급스럽고 세련된 느낌이었으면 해. 제품 이름과 짧은 광고 문구도 화면에 넣어줘. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-earbuds-brief/scene-earbuds-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 85.5 | – | 13.1분 | $2.67 | 51 | 64.5k | 1 |
| [threejs-skills](docs/results/scene-earbuds-brief/scene-earbuds-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | 85.5 | – | 11.0분 | $2.48 | 66 | 55.4k | 1 |
| [threejs-graphics](docs/results/scene-earbuds-brief/scene-earbuds-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-procedural-geometry` | 85.5 | – | 21.4분 | $4.47 | 55 | 111.1k | 1 |
| [threejs-cinematic](docs/results/scene-earbuds-brief/scene-earbuds-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 88.5 | – | 12.8분 | $2.79 | 40 | 72.6k | 1 |

### scene-penguin-brief — 배고픈 꼬마 펭귄이 얼음 구멍 옆의 생선 한 마리를 잡으려다 엉뚱하게 실패하는 20초짜리 코미디 애니메이션 장면을 만들어줘. 귀엽고 통통 튀는 만화 같은 느낌이었으면 해. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-penguin-brief/scene-penguin-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 88.5 | – | 23.3분 | $3.80 | 45 | 102.3k | 1 |
| [threejs-skills](docs/results/scene-penguin-brief/scene-penguin-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-materials` | 85.5 | – | 15.7분 | $3.25 | 36 | 89.8k | 1 |
| [threejs-graphics](docs/results/scene-penguin-brief/scene-penguin-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 88.5 | – | 23.1분 | $5.37 | 76 | 138.4k | 1 |
| [threejs-cinematic](docs/results/scene-penguin-brief/scene-penguin-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 91.5 | – | 22.2분 | $4.52 | 61 | 114.5k | 1 |

### scene-abstract-brief — 글자나 인물 없이 도형과 빛과 색만으로 이루어진 20초짜리 추상 모션 그래픽 장면을 만들어줘. 들리지 않는 음악에 맞춰 움직이는 것처럼 리듬감이 있으면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-abstract-brief/scene-abstract-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 88.5 | – | 13.6분 | $2.53 | 39 | 69.7k | 1 |
| [threejs-skills](docs/results/scene-abstract-brief/scene-abstract-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | 88.5 | – | 9.9분 | $2.13 | 40 | 50.1k | 1 |
| [threejs-graphics](docs/results/scene-abstract-brief/scene-abstract-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-bloom` | 88.5 | – | 12.3분 | $2.80 | 61 | 63.9k | 1 |
| [threejs-cinematic](docs/results/scene-abstract-brief/scene-abstract-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | 88.5 | – | 8.6분 | $1.78 | 21 | 49.3k | 1 |

<!-- RESULTS:END -->

## 현재까지 관찰

다이어그램의 다섯 조건만 3회씩, 나머지는 1회씩 실행했으므로 추천이 아니라 관찰입니다. 프롬프트별 자세한 메모는 [notes/](notes/)와 갤러리의 프롬프트 설명에 있습니다.

- **자동 평가 (2026-12-23, Opus 5.5 `high`, 85회 전부)**: 점수와 근거는 갤러리 평가 탭과 위 표의 "평가" 열에 있습니다. 채점 비용은 $15.63입니다.
  - **반복하면 점수가 크게 흔들립니다.** 다이어그램에서 같은 조건을 3회 돌리면 Opus `low`는 67 · 94 · 90점, diagram-design은 82 · 79 · 91점이었습니다. Opus `high`(91 · 94 · 91)와 Sonnet `high`(88 · 91 · 91)는 비교적 고르게 나왔습니다. 1회 실행끼리 10점 안쪽 차이는 우열로 보기 어렵습니다.
  - **스킬이 모델만 쓴 Opus `high`보다 높았던 곳**: 와이어프레임(effective-html-wireframe · auto +8.5), 데이터 차트(visual-explainer +10.5, 단 이 실행은 100점으로 고정한 기준 예시), 저장소 다이어그램(diagram-design +4, visual-explainer +3).
  - **낮았던 곳**: 다이어그램(스킬 5종 모두 첫 실행 기준 −6 ~ −12), Mermaid(archify −12, visual-explainer −16), 랜딩(taste-skill −7.5, taste-skill을 고른 auto −12), 설명 페이지의 archify(−21).
  - **카테고리 평균**: 설계도는 모델만 쓴 Opus `high`(89.0)가 1위이고, Sonnet `high`와 diagram-design이 86.7로 같았습니다. UX/UI 설계는 effective-html(92.8), 모델만 쓴 Sonnet `high`(91.2), Opus `high`(89.3) 순입니다.
  - **effort를 올려도 점수는 오르지 않았습니다.** 와이어프레임은 `high` 85.5, `xhigh` 90, `max` 86점이고, 다이어그램 `max`는 81점으로 `high`(91)보다 낮았습니다.
  - **비용 대비**: 모델만 쓴 Sonnet `high`는 UX/UI 평균 91.2점을 실행당 평균 $0.80에, 데이터 차트 94점을 $0.23에 냈습니다. Haiku는 설명 페이지 93점을 $0.03에 냈습니다.

- **게임 · 애니메이션 장면 파일럿 (2026-12-26, Opus 5.5 `high`, 18회)**: 실행마다 3번 채점한 중앙값이고, 조건마다 한 번씩만 돌렸습니다.
  - **게임은 스킬과 상관없이 비슷했습니다.** 다섯 변형의 평균이 86.5–88.75점이고, 요구 항목은 10회 모두 다 채웠습니다. 스킬을 쓴 실행은 기준선보다 비용이 1.2–2배, 시간이 1.2–1.8배 들었습니다. 되풀이된 약점은 어두운 화면, 작은 HUD 글자, 빛 번짐에 묻힌 주인공입니다.
  - **장면은 프롬프트마다 순위가 바뀌었습니다.** 간단한 용 장면은 threejs-graphics(88.5)와 threejs-cinematic(87)이 기준선(80)보다 높았고, 콘티가 자세한 사원 장면은 기준선(88.5)이 스킬 셋(83)보다 높았습니다. 다만 사원 기준선은 세 번의 채점이 88.5 · 88.5 · 83으로, 스킬과의 차이만큼 갈렸습니다. 용 장면에서는 눈을 뜨는 순간을 크게 잡았는지가 점수를 갈랐습니다.
  - **사원 콘티에는 함께 지킬 수 없는 조건이 있습니다.** 카메라가 다가가면서 시야각을 70°에서 30°로 좁히면 돌문이 몇 배로 커집니다. 네 변형 모두 시야각을 거꾸로 바꿔 돌문 크기를 지키고, 마지막 답변에 까닭을 적었습니다.
  - **슈터의 점수는 정해진 입력이 적을 맞혔는지에도 달렸습니다.** 셋은 적을 한 기 잡아 화면의 점수가 올랐고, 기준선과 threejs-graphics는 0점으로 끝났습니다. judge는 기준선의 "조작과 반응"을 점수 변화가 보이지 않는다며 4점으로 매겼지만, 똑같이 0점인 threejs-graphics에는 4.5점을 줬습니다(종합 2점 차이).
  - fps는 내장 Intel GPU로 쟀습니다. 이 컴퓨터에는 RTX 5090도 있지만 화면 없는 Chrome은 내장 GPU를 씁니다. 게임은 모두 59fps 이상이고, 장면은 46.4–60fps입니다. 용 · threejs-cinematic(46.4)만 50fps보다 낮아 종합에서 1.5점이 깎였습니다.

- **게임 2단계 (2026-12-26, Opus 5.5 `high`, 12회)**: 기준선과 파일럿에서 고른 두 스킬을 나머지 네 프롬프트에 한 번씩 돌렸습니다. 실행마다 3번 채점한 중앙값입니다.
  - **파일럿까지 합쳐도 스킬 차이는 작습니다.** 여섯 프롬프트 평균은 threejs-graphics 86.1, awesome-gamedev 85.7, 기준선 84.8이고, 아래에 적은 까닭으로 공성전을 빼면 awesome-gamedev 88.75, threejs-graphics 88.25, 기준선 86.5입니다. 두 스킬의 순서가 공성전을 넣느냐에 따라 바뀌므로, 어느 스킬이 낫다고 말할 수 없습니다. 기준선은 어느 쪽으로 셈해도 가장 낮지만 차이가 1–2점이고, 조건마다 한 번씩만 돌린 결과입니다.
  - **스킬은 시간과 비용을 더 씁니다.** 여섯 프롬프트 평균은 기준선 22.0분 · $4.47, awesome-gamedev 29.7분 · $5.85, threejs-graphics 36.1분 · $7.00입니다.
  - **가장 높은 것은 슈터 · 간단의 awesome-gamedev(92.5)입니다.** 갑판과 조명이 한 분위기로 맞는다는 평을 받았고, 입력 순서대로 쏜 탄이 적을 한 기 맞혀 점수와 처치 수가 바뀌는 것도 화면에 나왔습니다. 같은 프롬프트의 기준선은 한 기도 잡지 못했습니다.
  - **공성전 점수에는 붕괴 장면이 들어 있지 않습니다.** 입력 순서대로 쏜 돌이 여섯 실행 모두 빗나가 탑이 무너지지 않았고, 저절로 끝나는 판도 없었습니다. judge는 충돌 · 붕괴 연출과 점수 변화를 확인하지 못했다고 적었습니다. 조건은 여섯 실행이 같지만, 점수(75.5–83.5)를 다른 게임과 견주면 안 됩니다.
  - 세 번의 채점은 공성전 · 구체적의 두 실행에서 6점, 나머지 열 실행에서 2.5점까지 갈렸습니다.
  - 12회 모두 요구 항목을 다 채웠고, 59.8–60fps에 오류와 빈 화면이 없습니다. 러너 · 구체적의 awesome-gamedev는 결과 화면의 문구("숲길이 어두워졌어요")를 요구 항목의 낱말에 더한 뒤에 다 채운 것입니다.

- **장면 2단계 (2026-12-26, Opus 5.5 `high`, 11회)**: 기준선과 파일럿에서 고른 두 스킬을 나머지 네 프롬프트에 한 번씩 돌렸습니다. 실행마다 3번 채점한 중앙값입니다.
  - **스킬이 낫다는 증거가 없습니다.** 여섯 프롬프트 평균은 기준선 83.75, threejs-graphics 83.5입니다. threejs-cinematic은 용 · 구체적을 끝내지 못해, 셋이 모두 끝낸 다섯 프롬프트로 견주면 기준선 83.9, threejs-graphics 83.0, threejs-cinematic 81.7입니다. 조건마다 한 번씩만 돌렸고, 세 번의 채점은 칠석 · 구체적의 기준선에서 8.5점(80 · 71.5 · 80), 칠석 · 간단의 기준선과 threejs-graphics에서 5.5점까지 갈렸습니다. 평균의 차이는 이보다 작습니다.
  - **스킬이 앞선 것은 용 장면뿐입니다.** 용 두 프롬프트에서는 두 스킬의 끝낸 실행이 모두 기준선보다 3–8.5점 높고, 칠석과 사원 네 프롬프트에서는 기준선이 가장 높습니다.
  - **threejs-cinematic은 용 · 구체적을 60분 상한 안에 끝내지 못했습니다.** 같은 조건으로 두 번 돌려 두 번 다 걸렸습니다. 점수를 매기지 않고 표에 "–"로 둡니다.
  - **칠석 · 구체적의 점수는 실제보다 낮을 수 있습니다.** 콘티는 카메라가 14–18초에 두 사람을 한 바퀴 돌게 하는데, 정해 둔 시점인 15초와 17초가 한 사람의 등 뒤에 옵니다. judge는 세 실행 모두 손을 맞잡는 모습이 보이지 않는다고 적었지만, 실시간으로 열어 보면 셋 다 16초에 또렷이 보입니다. 조건은 셋이 같지만, 점수(74.5–80)를 다른 장면과 견주면 안 됩니다.
  - **스킬을 쓴 장면은 무거워지기도 했습니다.** 사원 · 간단은 threejs-graphics 35.2fps, threejs-cinematic 44.6fps로 50fps보다 낮아 1.5점씩 깎였습니다. 깎이지 않았다면 기준선과 같은 85.5점입니다.

- **장르 폭 (2026-12-27, Opus 5.5 `high`, 16회)**: 장면 변형 네 개를 SF 누아르(네온 골목) · 제품 광고(이어폰) · 카툰 코미디(꼬마 펭귄) · 추상 모션 그래픽의 간단한 요청에 한 번씩 돌렸습니다.
  - **스킬 없이도 네 장르를 모두 소화합니다.** 기준선은 네 장르에서 85.5–88.5점입니다.
  - **threejs-cinematic이 평균 88.13점으로 기준선(87점)보다 조금 높습니다.** 이어폰과 펭귄에서 3점씩 앞서고, 네온에서는 41.2fps로 1.5점이 깎여 그만큼 뒤집니다. 앞선 두 실행은 세 번의 채점이 85.5–91.5점, 88.5–94점으로 갈려 3점 차이보다 폭이 넓습니다. 앞의 장면까지 합쳐 셋이 모두 끝낸 아홉 프롬프트로는 기준선 85.28, threejs-cinematic 84.56, threejs-graphics 79.78입니다.
  - **threejs-graphics의 네온 골목(40.5점)은 결과물의 결함입니다.** 2초 뒤부터 커다란 검은 면이 화면을 거의 다 가립니다. 캡처 도구 없이 실시간으로 열어도, 내장 GPU 대신 RTX 5090으로 열어도 똑같습니다. 이것을 뺀 세 장르 평균은 87.5점으로 기준선과 같습니다.
  - **threejs-skills는 어느 장르에서도 기준선을 넘지 못했습니다.** 파일럿에서 밀린 스킬이 다른 장르에서는 강한지 보려고 넣었는데, 네온과 펭귄에서 3–5.5점 낮고 나머지는 같습니다. 시간과 비용은 넷 가운데 가장 적습니다(12.9분 · $2.73).
  - **추상 모션 그래픽은 변형을 가르지 못합니다.** 네 실행을 세 번씩 채점한 열두 번이 모두 88.5점입니다.
  - **이어폰의 threejs-graphics는 실제보다 낮을 수 있습니다.** 세 실행에서 정해 둔 시점이 숏 사이의 암전에 걸려 한 장씩 검게 찍혔습니다(threejs-cinematic 13초, threejs-graphics 15초, threejs-skills 9초). check는 캔버스만 보고 빈 화면을 세어서, 페이지 덮개로 어두워지는 뒤의 두 실행을 0장으로 judge에 알렸습니다. judge는 threejs-graphics에서만 세 번 모두 흐름이 끊긴다고 적었고, 나머지 둘은 암전으로 보아 깎지 않았습니다. 한 단계 차이가 3점이라 threejs-cinematic과의 3점 차이가 여기서 왔을 수 있습니다.

- **게임 · 애니메이션 장면 점수표 (Opus 5.5 `high`)**: 실행마다 3번 채점한 중앙값입니다. "–"는 돌리지 않았거나 끝내지 못한 조합입니다.

  | 게임 | 러너 · 간단 | 러너 · 구체적 | 슈터 · 간단 | 슈터 · 구체적 | 공성전 · 간단 | 공성전 · 구체적 | 공성전 뺀 평균 | 여섯 평균 | 실행 평균 |
  |---|---|---|---|---|---|---|---|---|---|
  | threejs-graphics | 87.5 | 87.5 | 88 | 90 | 82 | 81.5 | 88.25 | 86.08 | 36.1분 · $7.00 (6회) |
  | awesome-gamedev | 87.5 | 87.5 | 92.5 | 87.5 | 83.5 | 75.5 | 88.75 | 85.67 | 29.7분 · $5.85 (6회) |
  | 기준선 | 87.5 | 87.5 | 85.5 | 85.5 | 83.5 | 79 | 86.5 | 84.75 | 22.0분 · $4.47 (6회) |
  | threejs-game-skills | 87.5 | – | – | 87.5 | – | – | – | – | 38.6분 · $7.21 (2회) |
  | threejs-skills | 85.5 | – | – | 87.5 | – | – | – | – | 28.1분 · $4.45 (2회) |

  | 장면 | 용 · 간단 | 용 · 구체적 | 칠석 · 간단 | 칠석 · 구체적 | 사원 · 간단 | 사원 · 구체적 | 평균 | 실행 평균 |
  |---|---|---|---|---|---|---|---|---|
  | threejs-graphics | 88.5 | 86 | 82.5 | 77 | 84 | 83 | 83.5 | 41.5분 · $9.76 (6회) |
  | threejs-cinematic | 87 | – | 80 | 74.5 | 84 | 83 | – | 40.7분 · $9.62 (5회) |
  | 기준선 | 80 | 83 | 85.5 | 80 | 85.5 | 88.5 | 83.75 | 33.8분 · $7.31 (6회) |
  | threejs-skills | 80 | – | – | – | – | 83 | – | 39.0분 · $9.43 (2회) |

  | 장르 폭 | 네온 · 간단 | 이어폰 · 간단 | 펭귄 · 간단 | 추상 · 간단 | 평균 | 실행 평균 |
  |---|---|---|---|---|---|---|
  | threejs-graphics | 40.5 | 85.5 | 88.5 | 88.5 | 75.75 | 20.0분 · $4.51 (4회) |
  | threejs-cinematic | 84 | 88.5 | 91.5 | 88.5 | 88.13 | 16.7분 · $3.56 (4회) |
  | 기준선 | 85.5 | 85.5 | 88.5 | 88.5 | 87 | 17.4분 · $3.34 (4회) |
  | threejs-skills | 80 | 85.5 | 85.5 | 88.5 | 84.88 | 12.9분 · $2.73 (4회) |

- **다이어그램, 같은 버전끼리 비교**: 다섯 조건을 Claude Code 2.1.351로 2회씩 다시 돌린 평균은 Opus `low` 3.7분 · $0.93, `medium` 4.5분 · $1.02, `high` 7.8분 · $1.99, Sonnet `high` 3.3분 · $0.60, diagram-design 5.6분 · $1.73입니다. `low`와 `medium`은 거의 차이가 없고, `high`에서 시간 1.7배 · 비용 2배로 뜁니다. "모델만" 결과 여덟 장은 모두 토픽마다 가로줄을 긋는 배치, 번호 붙은 실패 경로 두 갈래, 경로별 보기 버튼을 갖췄고 1440px 안에 들어왔습니다. 첫 실행에서 라벨이 겹치고 화면 밖으로 넘쳤던 `low`도, 화면을 캡처해 확인한 반복 실행에서는 그림만 보고 `medium` · `high`와 구분하기 어려웠습니다. Sonnet은 세 번 모두 10/10이지만 그림 글자가 Opus보다 작습니다. 조건마다 2회라 작은 차이에는 의미를 두지 않습니다.
- **나머지 여섯 프롬프트, 모델·effort 비교 (2026-12-18, 같은 버전)**: 프로토타입 · 랜딩 · 설명 페이지 · Mermaid · 저장소 다이어그램 · 데이터 차트를 모델만 쓴 Sonnet · Haiku `high`와 Opus `low` · `medium`으로 한 번씩, 모두 24회 돌렸습니다 (Claude Code 2.1.351, 합계 $12.35). 24회 모두 요구한 동작 · 숫자 · 연결을 지켰습니다 (프로토타입은 직접 눌러 보고, 점수와 금액은 다시 계산하고, Mermaid와 저장소 다이어그램은 정답과 대조). 여섯 프롬프트 평균은 Opus `low` 1.5분 · $0.41, `medium` 4.4분 · $1.03, Sonnet `high` 3.1분 · $0.54, Haiku `high` 3.9분 · $0.08입니다. 차이는 정확도가 아니라 마무리에서 났습니다. Opus `low`는 Mermaid 원본을 그대로 붙여 Mermaid 라이브러리로 그리게 하고 0.6분에 끝내거나, 저장소 다이어그램을 틀보다 넓은 채로 두는 등 손을 덜 댔습니다. `medium`은 SVG를 직접 그리고, 상자를 누르면 근거 코드를 보여 주거나, 선 교차에 건너뛰기 표시를 넣는 등 장치를 더했습니다. 프로토타입의 대여일 수는 프롬프트가 셈법을 정하지 않아 갈렸습니다. Opus `low` · `medium`만 박 수로 세어 5–7일을 2일로 계산했고 (다른 결과는 3일), 이 셈법을 답변에 밝혔습니다. 절반 넘는 실행이 답변에서 브라우저로 직접 확인하지 않았다고 밝혔지만, 열어 보니 JS 오류는 없었습니다. 같은 프롬프트의 Opus `high`는 2.1.334 · 2.1.337에서 돌린 첫 실행뿐이라, 시간과 비용은 대략으로만 비교하세요.
- **다이어그램, 첫 실행과 반복 실행의 차이**: Opus `high`의 "모델만"과 diagram-design을 3회씩 돌렸습니다. 반복 실행의 시간은 첫 실행의 절반 이하, 비용은 53–66%였습니다 (모델만 18.0분 · $3.35 → 8.4분 · $2.21, 7.2분 · $1.78 / diagram-design 12.8분 · $2.99 → 5.4분 · $1.68, 5.7분 · $1.78). 그 사이 Claude Code가 2.1.334에서 2.1.351로 바뀌어, 버전 영향인지 편차인지는 나눌 수 없습니다. 다른 조건에서는 폭이 달랐습니다. Opus `medium`은 시간 약 60% · 비용 63–68%로 줄었고, Sonnet은 시간만 59–67%로 줄고 비용은 85–103%였으며, Opus `low`는 시간이 그대로이고 비용은 19–25% 늘었습니다. 결과물의 성격은 유지됐습니다. 모델만은 세 번 모두 20–22단계 흐름과 경로별 보기 버튼을 만들었고, diagram-design은 세 번 모두 14단계짜리 정적인 그림을 같은 스타일로 그렸습니다. 배치는 매번 달라서, 모델만의 선 겹침은 첫 실행에서만 심했고 diagram-design은 세 번 중 한 번만 그림이 1440px 안에 들어왔습니다.
- **다이어그램 (첫 실행끼리 비교)**: 대부분 요구 항목을 다 채웠습니다. 모델만 쓴 Opus 중에서는 `medium`(7.6분 · $1.56)이 그림을 1440px 안에 넣고 정상·실패 경로를 버튼으로 나눠 보여 줘 가장 읽기 쉬웠습니다 (범례 제목 글자가 없어 검사는 9/10). `max`는 62.1분 · $10.38로 가장 비쌌습니다. 21단계 설명 패널과 단계별 재생까지 갖췄지만, 1440px에서는 오른쪽 외부 시스템 열이 잘립니다. 차이는 배치와 가독성에서 납니다. archify는 겹침이 거의 없지만 글자가 작습니다. diagram-design은 정돈되어 보이지만 그림이 1440px 화면보다 넓어 가로로 스크롤해야 오른쪽 끝이 보입니다. `auto`도 같은 스킬을 골랐습니다. effective-html-diagram은 Kafka 토픽 레인과 흐름 재생기처럼 해석을 돕는 장치가 가장 많습니다.
- **다이어그램 (GPT-6.1 Terra, 기준선 1회)**: 2.2분에 출력 토큰 6.9k로 이 프롬프트에서 가장 짧게 끝났고 10/10입니다. 그림 전체가 1440px 안에 들어오고 배치가 단정합니다. 다만 정상 흐름 번호와 실패 경로가 그림이 아니라 아래 설명 카드에만 있습니다. 범례에는 빨간 "실패 · 보상 경로" 선이 있지만 그림에는 그 선이 하나도 없습니다.
- **와이어프레임**: Opus·Sonnet은 스킬과 상관없이 거의 같은 세 시안 축을 골랐습니다. 스킬은 표현 방식을 바꿨습니다. effective-html-wireframe은 시안 전환과 가정 메모를 붙였고, taste-skill은 저충실도를 지켰습니다. Opus effort를 `low`부터 `max`까지 올리면 시간과 비용이 대략 두 배씩 늘었습니다(1.8분 · $0.40 → 39.1분 · $7.68). 다섯 단계 모두 9/9였고, 올라갈수록 공통 예시·설계 주석·검증 지표 같은 문서 장치가 늘었을 뿐 시안 축은 거의 같았습니다.
- **프로토타입**: 네 변형 모두 날짜 계산·예약 불가일·입력 검증을 제대로 구현했습니다 (직접 눌러 확인). effective-html-prototype은 막힌 날을 가로지르는 기간에 대안을 제시하고 키보드 조작·테마·실패 시나리오까지 붙여 가장 꼼꼼했고, `auto`는 7.7분 · $1.60로 스킬 비교에서 가장 빨랐습니다. taste-skill은 웹사이트용 검사 기준과 충돌해 26.9분이 걸렸습니다.
- **Mermaid 다시 그리기**: 다섯 변형 모두 연결 27개와 고리·막다른 단계를 빠짐없이 옮겼습니다 (정답과 그림을 직접 대조). diagram-design(`import-mermaid`)이 발표용으로 가장 깔끔했고, archify가 9.2분 · $1.86로 스킬 비교에서 가장 빨랐으며 원본과의 일치를 스크립트로 검증했습니다. `auto`는 스스로 `import-mermaid`를 골랐습니다.
- **데이터 차트**: 다섯 변형 모두 숫자가 정확했고, 모두 생키 흐름도 + 가로 막대 + 합계 누적 막대라는 같은 구성을 골랐습니다. 스킬은 스타일과 검산 표현만 바꿨고, 스킬 비교에서는 모델만 쓴 실행이 3.6분 · $0.86로 가장 빠르고 쌌습니다. 모델과 effort를 바꾼 네 결과(0.9–2.5분 · $0.03–0.41)도 같은 구성이었습니다.
- **설명 페이지 (explainer)**: 다섯 변형 모두 라이더 점수 계산이 정확했고 (표의 값으로 직접 다시 계산), 규칙에 없는 부분을 "가정"으로 밝혔습니다. 줄거리도 모두 같았습니다 (가장 가까운 라이더가 점수로 밀리고, 3명 연속 거절 뒤 3km에서 찾은 라이더가 1분 남짓에 수락). archify가 3.1분 · $0.75로 스킬 비교에서 가장 빠르고 쌌지만 결과가 숨김 폴더 `.archify/`에 저장됩니다. effective-html은 가중치 슬라이더로 순위를 직접 바꿔 보게 했고, visual-explainer는 15.8분 · $3.07로 가장 비쌌습니다. `auto`는 archify를 골랐지만 안내 문서만 읽고 HTML은 직접 썼습니다.
- **랜딩**: 네 변형 모두 요구 항목 10/10입니다. 모델만 쓴 결과(12.5분 · $2.80)와 effective-html(15.4분 · $2.95)은 일러스트로 "같은 단지 이웃" 장면을 만들었습니다. taste-skill은 96.5분 · $12.63로 이 벤치에서 가장 비쌌습니다. 스킬이 정한 회청색 배색, 한 화면 높이 섹션, 실제 HTML 앱 화면, 움직이는 카드를 그대로 따랐지만 스톡 사진이 해외 풍경이고, 390px에서 폼 제목 첫 글자가 잘립니다. taste-skill을 고른 `auto`(57.3분 · $8.42)는 스킬의 배색이 "SaaS 템플릿 같다"며 따뜻한 색으로 바꾸고 셰이더 효과를 뺐으며, 마포 아파트·경의선숲길 사진을 골라 동네 느낌이 가장 강했습니다. 두 결과 모두 스킬 키트(약 38MB)를 통째로 복사해 와서, 페이지가 쓰지 않는 파일은 저장소에서 뺐습니다.
- **저장소 다이어그램**: 다섯 변형 모두 [정답](fixtures/README.md)의 흐름을 그렸고, 코드에 없는 것은 그리지 않았으며, 고정 사본에 README가 없어 `summary.mjs`가 실패한다는 점까지 짚었습니다. 차이는 보여 주는 방식에서 났습니다. diagram-design은 생성·게시 두 그림과 파일별 "만드는 쪽 · 읽는 쪽 · 근거 줄" 표로 근거를 가장 촘촘히 남겼고 (인용한 줄 번호를 사본에서 확인), archify는 12.0분 · $2.69로 스킬 비교에서 가장 쌌지만 파일 이름을 상자를 눌러야 열리는 패널에만 적어 요구 항목이 8/10으로 나왔습니다. visual-explainer는 그림 오른쪽 열이 1440px에서 잘립니다. `auto`는 스킬을 하나도 부르지 않았고 17.3분 · $4.19로 가장 비쌌습니다.
- **비용 대비**: 모델만 쓴 Sonnet `high`(다이어그램 5.2분 · $0.63)와 Opus `low`(와이어프레임 1.8분 · $0.40)가 Opus `high` 스킬 실행(12–18분 · $2.3–3.7, 첫 실행 기준)보다 훨씬 싸면서 요구 항목은 거의 다 채웠습니다. Haiku는 다이어그램 $0.16로 겹침이 적은 배치를 냈지만, 와이어프레임에서는 시안 비교 섹션을 빠뜨렸습니다. 나머지 여섯 프롬프트에서는 Haiku가 $0.03–0.30로 모두 요구한 동작과 숫자를 지켰습니다. 다만 같은 버전으로 반복한 다이어그램에서는 차이가 줄었습니다. Opus `high` diagram-design(평균 5.6분 · $1.73)은 Sonnet `high`(3.3분 · $0.60)보다 시간 1.7배 · 비용 2.9배, Opus `low`(3.7분 · $0.93)보다 시간 1.5배 · 비용 1.9배였습니다.

## 실행한 프롬프트

| 프롬프트 | 내용 | 프리셋 |
|---|---|---|
| [`wireframe`](prompts/wireframe.md) | 가상의 동네 물건 대여 서비스 "모음"의 모바일 와이어프레임 시안 3개 (화면 4개씩, 시안 간 비교 포함) | `standard` |
| [`diagram`](prompts/diagram.md) | 가상의 음식 배달 플랫폼 "한끼배달"의 주문 처리 아키텍처 다이어그램 (클라이언트 3, 서비스 7, Kafka 토픽 5, 저장소, 실패 경로, 경계, 범례) | `standard` |
| [`prototype`](prompts/prototype.md) | "모음"의 대여 요청 흐름 인터랙티브 프로토타입 (4단계, 금액 재계산, 예약 불가일, 입력 검증) | `prototype` |
| [`mermaid-redraw`](prompts/mermaid-redraw.md) | 기존 Mermaid를 빠짐없이 다시 그리기 (노드 22 · 간선 27, [정답](fixtures/README.md)) | `mermaid-redraw` |
| [`data-chart`](prompts/data-chart.md) | 정산 숫자를 틀리지 않고 차트로 옮기기 | `data-chart` |
| [`landing`](prompts/landing.md) | "모음"의 서비스 소개 랜딩 페이지 (첫 화면, 이용 3단계, 인기 물건, 안심 장치, 수익 예시·후기, 다운로드·사전 등록, 데스크톱·모바일) | `landing` |
| [`explainer`](prompts/explainer.md) | "한끼배달" 배차 규칙 6개를 한 페이지로 설명 (결론 먼저, 예시 주문 단계 재생, 점수가 순위를 바꾸는 모습) | `explainer` |
| [`repo-diagram`](prompts/repo-diagram.md) | 이 하네스의 고정 사본을 읽고 프롬프트 → 갤러리까지 구조·데이터 흐름 그리기 (근거 파일 표시, [정답](fixtures/README.md)) | `repo-diagram` |

`--preset features`는 뒤의 다섯 프롬프트를 묶은 것입니다. `--preset features-models`(24회)는 프로토타입과 뒤의 다섯 프롬프트를 모델만 쓴 Sonnet · Haiku `high`와 Opus `low` · `medium`으로 돌립니다. Claude 조합은 모두 한 번씩 끝냈습니다 (`--preset standard,prototype,features,features-models --dry-run` 기준 남은 실행 0개).

`--preset standard`(22회)는 세 축으로 구성됩니다.

| 축 | 고정 | 바뀌는 것 |
|---|---|---|
| 스킬 비교 | Opus 5.5 · effort `high` | wireframe: baseline · auto · effective-html-wireframe · taste-skill / diagram: baseline · auto · archify · diagram-design · visual-explainer · effective-html-diagram |
| 모델 비교 | baseline · effort `high` | Opus 5.5 · Sonnet 5.5 · Haiku 5.5 |
| effort 비교 | baseline · Opus 5.5 | `low` · `medium` · `high` · `xhigh` · `max` |

## 공정성을 위해 한 일

- **실행 환경 분리**. 매 실행은 저장소 밖의 빈 임시 폴더에서 `claude -p`로 돌립니다. `--setting-sources project`로 실행자 개인의 스킬·플러그인·훅·CLAUDE.md를 빼고, `--strict-mcp-config`로 MCP 서버를 끄고, `disableBundledSkills`로 Claude Code 내장 스킬까지 끕니다. 그 다음 변형이 지정한 플러그인만 `--plugin-dir`로 넣습니다. 각 결과의 `transcript.jsonl` 첫 줄(init)에서 실제로 로드된 스킬 목록을 확인할 수 있습니다.
- **같은 지시문**: 모든 실행에 같은 짧은 하네스 지시문을 붙입니다 — 질문하지 말고 끝까지 할 것, 결과 파일은 작업 폴더에 저장할 것, 브라우저 창을 열거나 업로드하지 말 것. ([`bench.config.json`](bench.config.json)의 `run.appendSystemPrompt`)
- **같은 권한**: `acceptEdits` + 허용 도구 목록(Bash, 파일 도구, Skill, Task, WebSearch 등). claude.ai 아티팩트 게시 같은 외부 게시 도구는 막습니다.
- **스킬 버전 고정**: 스킬 저장소는 커밋 SHA로 고정해 `.cache/`에 받아 씁니다.
- **익명화**: 공개 전에 트랜스크립트와 산출물의 로컬 경로·사용자명을 `~`, `<work>`로 바꾸고, 서명·머신 정보는 지웁니다.

## 자동 평가

- 카테고리마다 기준표로 실행마다 기준별 1–5점과 근거를 매기고, 가중치를 곱해 100점 만점 종합 점수를 냅니다. 웹 페이지는 카테고리 넷(설계도 · 설명 · 데이터 · UX/UI)에 기준이 5개씩, 슬라이드는 분야 넷에 6개씩, 게임은 5개, 애니메이션 장면은 4개입니다([`evals/rubrics.json`](evals/rubrics.json)).
- 평가 모델은 Opus 5.5 `high`입니다(`npm run judge`, [`bench.config.json`](bench.config.json)의 `judge`). 어떤 모델이나 스킬로 만들었는지는 알려 주지 않습니다.
- 평가 모델이 보는 자료:
  - 1440px 첫 화면과 전체 화면 스크린샷, UX/UI는 390px 화면도
  - check 측정값과 자동 클릭 기록
  - 페이지 글과 정답 자료
  - 만든 모델의 마지막 답변
  - 게임 · 애니메이션 장면은 위의 스크린샷 대신 시간별 화면을 봅니다. 게임은 같은 입력을 넣으며 찍은 12장, 장면은 정해진 시각에 찍은 8장입니다([ADR 0007](docs/adr/0007-game-scene-harness-controlled-capture.md))
- 기술 완성도는 평가 모델이 아니라 check 측정값(가로 넘침, 잘린 글자, JS 오류, UX/UI의 390px 문제)으로 계산합니다. 게임 · 애니메이션 장면은 fps, 콘솔 오류, 빈 화면, 장면의 자동 재생과 반복으로 계산합니다.
- 카테고리마다 점수를 고정한 기준 예시 2–3개를 눈금으로 함께 줍니다. 표에서 †로 표시합니다.
- 슬라이드 · 게임 · 애니메이션 장면 기준표는 실행마다 3번 채점해 기준별 중앙값을 씁니다. 기준 예시는 모델 · effort 비교가 끝난 뒤에 정하므로, 그때까지의 점수는 기준 예시 없이 매긴 것입니다([ADR 0003](docs/adr/0003-slide-repeated-judging-and-late-anchors.md)).
- 평가는 실행 폴더의 `eval.json`에 남깁니다. 평가 모델, effort, 사고 토큰, 지시문 · 기준표 버전을 함께 적습니다. 이 중 하나나 대표 HTML이 바뀌면 "평가 대기"가 되고 다시 채점합니다.

## 요구 항목 검사

[`checks/<프롬프트>.json`](checks/)에 프롬프트가 요구한 항목을 정규식으로 적어 두면, `npm run shots`(또는 `npm run check`)가 스크린샷 뒤에 브라우저로 결과 HTML을 열어 렌더된 글자에서 항목을 찾고 가로 넘침과 JS 오류를 기록합니다. 숨겨진 탭의 글자도 읽고, 결과가 여러 파일이면 모두 읽습니다. 아이콘만 있는 버튼처럼 이름이 `aria-label`·`title`·`alt`에 있는 요소도 셉니다. 1440px 화면에서 잘려 어떤 스크롤로도 볼 수 없는 글자(`clipped`)와 옆으로 스크롤해야 보이는 글자(`scrollX`)도 함께 셉니다. 무한 반복 애니메이션(티커)처럼 페이지가 스스로 움직여 보여 주는 글자와, 옆에서 기다리다 넘겨 보이는 패널의 글자는 세지 않습니다. 글자가 있는지만 보므로 빠진 것은 잡지만 잘못 그린 것은 못 잡습니다. 게임은 같은 입력을 넣으며 화면에 나온 글자에서 찾고, 없으면 페이지 코드의 한국어 글자에서 찾아 따로 표시합니다. 애니메이션 장면에는 요구 항목이 없습니다.

## 한계

- **대부분 1회 실행**입니다. 3회 돌린 것은 다이어그램의 다섯 조건뿐입니다. LLM 출력은 매번 달라서 한 번의 결과로 우열을 단정하기 어렵습니다.
- **실행 시기가 다릅니다.** Claude Code 버전이 실행마다 다를 수 있습니다 (각 `meta.json`의 `claudeVersion`). 버전이 다른 실행끼리는 시간과 비용을 대략으로만 비교하세요. 결론을 내리려면 `--repeat`로 반복하세요.
- **자동 평가는 한 모델의 판단입니다.**
  - 같은 결과물을 같은 조건으로 다시 채점해도 종합 점수가 4점쯤 달라질 수 있습니다.
  - 같은 과제의 기준 예시가 있으면, 그와 스타일이 다른 결과의 시각 완성도를 0.5점(종합 약 3점) 낮게 보는 경향이 시험 채점에서 보였습니다. 지시문으로 줄이려 했지만 남아 있습니다.
  - 점수 차가 몇 점뿐이면 우열로 읽지 말고, 갤러리의 **토너먼트**로 이름을 가린 채 직접 골라 보세요.
- 비용은 토큰 사용량을 API 단가로 환산한 값입니다. 구독 요금제로 돌렸다면 실제 청구액이 아닌 참고값입니다.
- 스킬은 사용자가 `claude plugin install`로 설치했을 때와 같은 상태로 씁니다 (추가 `npm install` 없음). 스킬이 선택적으로 쓰는 도구(예: Playwright)가 없으면 스킬이 스스로 대체 경로를 택합니다.
- 일부 산출물은 CDN 폰트·라이브러리를 불러오므로 오프라인에서는 모양이 다를 수 있습니다.
- Fable 5.2는 기본 매트릭스에서 뺐습니다 (돌린 계정에서 추가 사용 크레딧이 필요). 크레딧이 있다면 `--models fable`로 돌릴 수 있습니다.
