# 실행 결과 상세

[README](README.md)의 결과 요약을 자세히 풀어 둔 문서입니다. 아래 표는 `npm run site`가 [docs/results/index.json](docs/results/index.json)에서 다시 만듭니다. 결과물은 [갤러리](https://quasar2yh.github.io/design-skill-combo/)에서 직접 열어 볼 수 있습니다.

## GPT 비교 조건

GPT 파일럿(`--preset gpt-pilot-xhigh`)은 GPT-6.2 Sol과 GPT-6.3 Astra에서 다이어그램 · 와이어프레임 · 데이터 차트의 기준선과 지정 스킬을 `xhigh`로 비교합니다. 프롬프트마다 4회씩 12회를 모두 마쳤습니다. 데이터 차트의 GPT-6.3 Astra · `visual-explainer`는 사용 한도로 멈췄다가 이어서 끝낸 실행입니다. 앞부분은 Codex CLI 0.178.0, 나머지는 0.180.0-alpha.5.1로 돌았습니다. 아래 표에는 앞서 실행한 GPT-6.1 Terra `high`와 GPT-6.2 Astra `xhigh` 다이어그램 기준선도 있습니다.

- **다이어그램**: 파일럿 4회의 자동 평가는 80–88점입니다. 두 기준선에서 조작이 동작했고, `diagram-design` 지정 실행에서는 동작이 확인된 조작이 없었습니다. 지정 실행 중 `SKILL.md` 읽기가 로그에서 확인된 것은 GPT-6.3 Astra 1회입니다.
- **와이어프레임**: 요구 항목은 4회 중 3회가 9/9입니다. GPT-6.3 Astra의 `effective-html-wireframe` 실행은 시안 항목이 자동 검사에서 미충족으로 표시돼 8/9입니다.
- **데이터 차트**: 4회 모두 요구 항목 7/7이고, 자동 평가는 82–89.5점입니다. `visual-explainer`를 지정한 두 실행이 모두 89.5점으로, 기준선(Sol 85점, Astra 82점)보다 높습니다. 조건마다 1회라 경향으로만 봅니다. 두 기준선은 금액 흐름을 생키로 표현했고, GPT-6.2 Sol의 `visual-explainer` 실행에는 가게 · 라이더 · 플랫폼별 강조 버튼이, GPT-6.3 Astra의 실행에는 금액 · 비중 전환과 CSV 다운로드가 있습니다.

조건마다 한 번씩 돌린 결과입니다. 모델과 스킬의 성능 차이를 판단하려면 같은 조건의 반복 실행이 필요합니다.

랜딩 페이지의 `xhigh` 기준선은 GPT-6.2 Sol 82점, GPT-6.3 Astra 86점입니다. Sol은 생성한 동네 대여 사진을 첫 화면에 배치했고 요구 항목은 9/10입니다. Astra는 일러스트를 쓰고 인기 물건의 대여료·보증금과 빌려주는 사람의 수익 계산기를 제공해 10/10입니다.

두 CLI는 같은 과제와 고정 스킬 커밋을 쓰고, 각자의 도구와 스킬 실행 환경에서 결과를 생성합니다. `high`는 각 모델이 정한 설정값이라 같은 이름이어도 같은 양의 추론을 뜻하지 않습니다.

Codex의 `auto`는 설치한 스킬 중 필요한 것을 모델이 고릅니다. 표의 읽기 기록은 실행 로그에서 관측된 `SKILL.md` 읽기를 나타냅니다. 명시적으로 지정한 스킬이나 명령은 읽기 기록과 함께 표시합니다. Codex는 벽시계 시간과 토큰 사용량을 기록하고, 비용과 턴은 CLI에서 값을 제공하는 Claude Code 실행에 표시합니다.

<!-- RESULTS:START -->
## 실행 결과 표

실행 274회 · 성공 274회 · Claude Code 2.1.337, 2.1.351, 2.1.334, 2.1.341 · Codex CLI 0.178.0, 0.180.0-alpha.5.1. 각 행에서 해당 실행의 메타데이터를 볼 수 있습니다. 비용은 토큰을 API 단가로 환산한 참고값입니다. 평가는 카테고리 기준표로 매긴 100점 만점 점수이고, †는 점수를 고정한 기준 예시, 대기는 아직 채점하지 않은 실행입니다. 게임과 애니메이션 장면은 채점하지 않아 평가 열이 없습니다.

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
| [baseline](docs/results/wireframe/wireframe__baseline__gpt-6.2-sol__xhigh/meta.json) | gpt-6.2-sol | xhigh | 성공 | – | 89.0 | 9/9 | 11.9분 | – | – | 33.4k | 1 |
| [baseline](docs/results/wireframe/wireframe__baseline__gpt-6.3-astra__xhigh/meta.json) | gpt-6.3-astra | xhigh | 성공 | – | 79.0 | 9/9 | 17.2분 | – | – | 41.7k | 1 |
| [auto](docs/results/wireframe/wireframe__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `plannotator-effective-html:html` | 94.0 | 9/9 | 11.0분 | $2.33 | 30 | 61.7k | 1 |
| [effective-html-wireframe](docs/results/wireframe/wireframe__effective-html-wireframe__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html-wireframe` | 94.0 | 9/9 | 11.4분 | $2.41 | 25 | 70.3k | 1 |
| [effective-html-wireframe](docs/results/wireframe/wireframe__effective-html-wireframe__gpt-6.2-sol__xhigh/meta.json) | gpt-6.2-sol | xhigh | 성공 | `$html-wireframe` · 읽기 기록 `design-artifact` `html-wireframe` | 83.5 | 9/9 | 9.7분 | – | – | 26.0k | 1 |
| [effective-html-wireframe](docs/results/wireframe/wireframe__effective-html-wireframe__gpt-6.3-astra__xhigh/meta.json) | gpt-6.3-astra | xhigh | 성공 | `$html-wireframe` · 읽기 기록 `design-artifact` `html-wireframe` | 86.5 | 8/9 | 17.5분 | – | – | 41.8k | 1 |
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
| [baseline](docs/results/diagram/diagram__baseline__gpt-6.2-sol__xhigh/meta.json) | gpt-6.2-sol | xhigh | 성공 | – | 83.0 | 10/10 | 9.1분 | – | – | 25.4k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__gpt-6.2-astra__xhigh/meta.json) | gpt-6.2-astra | xhigh | 성공 | – | 85.0 | 10/10 | 9.9분 | – | – | 26.4k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__gpt-6.3-astra__xhigh/meta.json) | gpt-6.3-astra | xhigh | 성공 | – | 88.0 | 10/10 | 17.7분 | – | – | 41.7k | 1 |
| [auto](docs/results/diagram/diagram__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `diagram-design:diagram-design` | 79.0 | 10/10 | 15.1분 | $3.31 | 18 | 88.8k | 1 |
| [auto #2](docs/results/diagram/diagram__auto__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | ↳ `diagram-design:diagram-design` | 80.0 | 10/10 | 10.2분 | $2.49 | 19 | 61.8k | 1 |
| [effective-html-diagram](docs/results/diagram/diagram__effective-html-diagram__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html-diagram` | 85.0 | 10/10 | 17.5분 | $3.65 | 17 | 109.8k | 1 |
| [effective-html-diagram #2](docs/results/diagram/diagram__effective-html-diagram__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html-diagram` | 94.0 | 10/10 | 13.6분 | $3.07 | 25 | 85.4k | 1 |
| [archify](docs/results/diagram/diagram__archify__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/archify:archify` | 79.0 | 10/10 | 15.5분 | $2.94 | 27 | 75.6k | 1 |
| [archify #2](docs/results/diagram/diagram__archify__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | `/archify:archify` | 78.0 | 10/10 | 23.0분 | $5.50 | 51 | 127.7k | 1 |
| [diagram-design](docs/results/diagram/diagram__diagram-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 82.0 | 10/10 | 12.8분 | $2.99 | 22 | 73.2k | 1 |
| [diagram-design #2](docs/results/diagram/diagram__diagram-design__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 79.0 | 9/10 | 5.4분 | $1.68 | 13 | 35.3k | 1 |
| [diagram-design #3](docs/results/diagram/diagram__diagram-design__opus__high__r3/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 91.0 | 10/10 | 5.7분 | $1.78 | 17 | 37.3k | 1 |
| [diagram-design](docs/results/diagram/diagram__diagram-design__gpt-6.2-sol__xhigh/meta.json) | gpt-6.2-sol | xhigh | 성공 | `$diagram-design` | 80.0 | 8/10 | 8.2분 | – | – | 21.7k | 1 |
| [diagram-design](docs/results/diagram/diagram__diagram-design__gpt-6.3-astra__xhigh/meta.json) | gpt-6.3-astra | xhigh | 성공 | `$diagram-design` · 읽기 기록 `diagram-design` | 87.0 | 10/10 | 14.4분 | – | – | 30.1k | 1 |
| [visual-explainer](docs/results/diagram/diagram__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 82.0 | 10/10 | 16.6분 | $2.91 | 14 | 89.2k | 1 |
| [visual-explainer #2](docs/results/diagram/diagram__visual-explainer__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 88.0 | 10/10 | 16.2분 | $3.27 | 18 | 97.9k | 1 |

### prototype — 가상의 동네 물건 대여 서비스 "모음(Moeum)"의 '대여 요청' 흐름을 직접 눌러 볼 수 있는 모바일 프로토타입을 만들어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/prototype/prototype__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 83.5 | 6/6 | 2.3분 | $0.64 | 2 | 17.7k | 1 |
| [baseline](docs/results/prototype/prototype__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 79.0 | 6/6 | 4.0분 | $1.01 | 3 | 30.3k | 1 |
| [baseline](docs/results/prototype/prototype__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 91.0 | 6/6 | 9.6분 | $2.07 | 23 | 62.8k | 1 |
| [baseline #2](docs/results/prototype/prototype__baseline__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | – | 91.0 | 6/6 | 9.5분 | $2.00 | 13 | 62.1k | 1 |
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
| [baseline #2](docs/results/landing/landing__baseline__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | – | 90.0 | 10/10 | 12.6분 | $3.17 | 46 | 83.2k | 1 |
| [baseline](docs/results/landing/landing__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 93.5† | 10/10 | 4.2분 | $0.74 | 29 | 40.9k | 1 |
| [baseline](docs/results/landing/landing__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 86.0 | 10/10 | 2.7분 | $0.03 | 5 | 41.6k | 1 |
| [baseline](docs/results/landing/landing__baseline__gpt-6.2-sol__xhigh/meta.json) | gpt-6.2-sol | xhigh | 성공 | – | 82.0 | 9/10 | 13.5분 | – | – | 31.5k | 1 |
| [baseline](docs/results/landing/landing__baseline__gpt-6.3-astra__xhigh/meta.json) | gpt-6.3-astra | xhigh | 성공 | – | 86.0 | 10/10 | 21.8분 | – | – | 38.6k | 2 |
| [auto](docs/results/landing/landing__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `taste-skill:taste-skill` | 79.5 | 10/10 | 57.3분 | $8.42 | 109 | 105.4k | 4 |
| [taste-skill](docs/results/landing/landing__taste-skill__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/taste-skill:taste-skill` | 84.0 | 10/10 | 96.5분 | $12.63 | 189 | 144.2k | 2 |
| [effective-html](docs/results/landing/landing__effective-html__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html` | 93.5 | 10/10 | 15.4분 | $2.95 | 41 | 73.3k | 1 |

### explainer — 가상의 음식 배달 플랫폼 "한끼배달"이 주문 하나에 라이더를 어떻게 배정하는지, 처음 보는 사람도 이해할 수 있게 한 페이지로 설명해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/explainer/explainer__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 86.5 | 9/10 | 1.4분 | $0.34 | 2 | 10.5k | 1 |
| [baseline](docs/results/explainer/explainer__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 98.0† | 10/10 | 4.6분 | $0.93 | 3 | 31.1k | 1 |
| [baseline](docs/results/explainer/explainer__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 98.0 | 10/10 | 9.9분 | $1.84 | 17 | 54.7k | 1 |
| [baseline #2](docs/results/explainer/explainer__baseline__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | – | 98.0 | 10/10 | 8.2분 | $1.92 | 20 | 57.1k | 1 |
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
| [baseline #2](docs/results/mermaid-redraw/mermaid-redraw__baseline__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | – | 91.0 | 8/8 | 5.8분 | $1.10 | 9 | 35.1k | 1 |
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
| [baseline #2](docs/results/repo-diagram/repo-diagram__baseline__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | – | 83.0 | 10/10 | 7.6분 | $2.21 | 18 | 51.4k | 1 |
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
| [baseline #2](docs/results/data-chart/data-chart__baseline__opus__high__r2/meta.json) | Opus 5.5 | high | 성공 | – | 97.0 | 7/7 | 4.2분 | $0.96 | 13 | 27.2k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 94.0 | 7/7 | 1.3분 | $0.23 | 4 | 13.1k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 82.0 | 7/7 | 2.5분 | $0.03 | 10 | 33.2k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__gpt-6.2-sol__xhigh/meta.json) | gpt-6.2-sol | xhigh | 성공 | – | 85.0 | 7/7 | 9.2분 | – | – | 23.8k | 1 |
| [baseline](docs/results/data-chart/data-chart__baseline__gpt-6.3-astra__xhigh/meta.json) | gpt-6.3-astra | xhigh | 성공 | – | 82.0 | 7/7 | 19.9분 | – | – | 41.1k | 1 |
| [auto](docs/results/data-chart/data-chart__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `plannotator-effective-html:html` | 94.0 | 7/7 | 6.0분 | $1.34 | 15 | 36.2k | 1 |
| [diagram-design](docs/results/data-chart/data-chart__diagram-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/diagram-design:diagram-design` | 91.0 | 7/7 | 6.7분 | $1.85 | 17 | 37.3k | 1 |
| [visual-explainer](docs/results/data-chart/data-chart__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 100.0† | 7/7 | 7.9분 | $1.51 | 16 | 44.2k | 1 |
| [visual-explainer](docs/results/data-chart/data-chart__visual-explainer__gpt-6.2-sol__xhigh/meta.json) | gpt-6.2-sol | xhigh | 성공 | `$visual-explainer` · 읽기 기록 `visual-explainer` | 89.5 | 7/7 | 9.6분 | – | – | 24.3k | 1 |
| [visual-explainer](docs/results/data-chart/data-chart__visual-explainer__gpt-6.3-astra__xhigh/meta.json) | gpt-6.3-astra | xhigh | 성공 | `$visual-explainer` · 읽기 기록 `visual-explainer` | 89.5 | 7/7 | 16.2분 | – | – | 32.3k | 1 |
| [effective-html](docs/results/data-chart/data-chart__effective-html__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html` | 94.0 | 7/7 | 5.6분 | $1.18 | 14 | 32.5k | 1 |

### slides-lesson-brief — 중학교 2학년 과학 수업에서 쓸 "광합성" 슬라이드를 만들어줘. 수업은 45분이고, 목표는 학생들이 광합성의 재료와 결과물을 말하고 빛이 왜 필요한지 설명할 수 있게 되는 거야.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 평가 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/slides-lesson-brief/slides-lesson-brief__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 89.5 | 7/7 | 1.1분 | $0.36 | 2 | 7.3k | 1 |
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
| [baseline](docs/results/slides-earnings-full/slides-earnings-full__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 88.5 | 9/9 | 7.0분 | $1.02 | 27 | 55.9k | 1 |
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
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__opus__low/meta.json) | Opus 5.5 | low | 성공 | – | 91.5 | 6/6 | 1.5분 | $0.33 | 4 | 10.1k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | – | 95.5 | 6/6 | 3.8분 | $0.90 | 13 | 26.2k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 98.0 | 6/6 | 7.7분 | $1.80 | 15 | 51.8k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | – | 98.0 | 6/6 | 10.7분 | $1.62 | 27 | 87.7k | 1 |
| [baseline](docs/results/slides-proposal-brief/slides-proposal-brief__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | – | 89.5 | 6/6 | 3.7분 | $0.04 | 4 | 52.5k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/frontend-slides:frontend-slides` | 92.5 | 6/6 | 2.1분 | $0.57 | 3 | 15.0k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/frontend-slides:frontend-slides` | 96.0 | 6/6 | 7.0분 | $1.60 | 20 | 42.1k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 98.0 | 6/6 | 11.3분 | $2.59 | 27 | 69.0k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 95.5 | 6/6 | 10.1분 | $1.52 | 33 | 74.7k | 1 |
| [frontend-slides](docs/results/slides-proposal-brief/slides-proposal-brief__frontend-slides__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 91.5 | 6/6 | 5.5분 | $0.20 | 29 | 74.7k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/huashu-design:huashu-design` | 90.5 | 6/6 | 1.7분 | $0.45 | 2 | 11.9k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/huashu-design:huashu-design` | 97.0 | 5/6 | 5.6분 | $1.47 | 19 | 34.5k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 97.0 | 6/6 | 16.2분 | $4.09 | 73 | 78.2k | 2 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/huashu-design:huashu-design` | 96.0 | 6/6 | 12.9분 | $1.65 | 33 | 81.9k | 1 |
| [huashu-design](docs/results/slides-proposal-brief/slides-proposal-brief__huashu-design__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/huashu-design:huashu-design` | 95.5 | 6/6 | 8.3분 | $0.14 | 20 | 70.7k | 1 |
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
| [frontend-slides](docs/results/slides-trend-full/slides-trend-full__frontend-slides__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/frontend-slides:frontend-slides` | 83.5 | 9/9 | 7.7분 | $0.36 | 27 | 101.7k | 1 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__opus__low/meta.json) | Opus 5.5 | low | 성공 | `/huashu-design:huashu-design` | 83.5 | 9/9 | 1.6분 | $0.48 | 4 | 11.7k | 1 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__opus__medium/meta.json) | Opus 5.5 | medium | 성공 | `/huashu-design:huashu-design` | 91.0 | 9/9 | 6.9분 | $1.88 | 33 | 38.4k | 2 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/huashu-design:huashu-design` | 91.0 | 9/9 | 9.8분 | $2.45 | 37 | 53.5k | 2 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__sonnet__high/meta.json) | Sonnet 5.5 | high | 성공 | `/huashu-design:huashu-design` | 86.5 | 9/9 | 9.9분 | $1.49 | 31 | 70.8k | 2 |
| [huashu-design](docs/results/slides-trend-full/slides-trend-full__huashu-design__haiku__high/meta.json) | Haiku 5.5 | high | 성공 | `/huashu-design:huashu-design` | 81.5 | 9/9 | 5.0분 | $0.12 | 31 | 58.0k | 1 |
| [visual-explainer-slides](docs/results/slides-trend-full/slides-trend-full__visual-explainer-slides__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:generate-slides` | 85.0 | 9/9 | 9.7분 | $2.26 | 13 | 67.3k | 1 |

### game-runner-brief — 달빛이 비치는 숲길을 여우 정령이 끝없이 달리는 3D 러너 게임을 만들어줘. 쓰러진 나무와 가시덤불을 피하고, 길 위에 떠 있는 반딧불을 모아 점수를 올리는 게임이야. 달릴수록 점점 빨라져. 조작과 세부 규칙은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-runner-brief/game-runner-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 5/5 | 14.3분 | $2.84 | 38 | 77.4k | 1 |
| [threejs-skills](docs/results/game-runner-brief/game-runner-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` | 5/5 | 17.7분 | $3.59 | 37 | 95.2k | 1 |
| [threejs-graphics](docs/results/game-runner-brief/game-runner-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 5/5 | 19.9분 | $4.47 | 58 | 107.8k | 1 |
| [threejs-graphics](docs/results/game-runner-brief/game-runner-brief__threejs-graphics__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-camera-direction` ↳ `threejs-graphics:threejs-procedural-vegetation` ↳ `threejs-graphics:threejs-procedural-geometry` ↳ `threejs-graphics:threejs-procedural-animation` ↳ `threejs-graphics:threejs-terrain-and-landscapes` ↳ `threejs-graphics:threejs-lighting-and-gi` ↳ `threejs-graphics:threejs-atmosphere-aerial-perspective` ↳ `threejs-graphics:threejs-procedural-vfx` ↳ `threejs-graphics:threejs-shadow-systems` ↳ `threejs-graphics:threejs-bloom` ↳ `threejs-graphics:threejs-exposure-color-grading` ↳ `threejs-graphics:threejs-image-pipeline` ↳ `threejs-graphics:threejs-temporal-stability` ↳ `threejs-graphics:threejs-visual-validation` | 5/5 | 122.0분 | $39.44 | 489 | 653.9k | 1 |
| [threejs-game-skills](docs/results/game-runner-brief/game-runner-brief__threejs-game-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-game-skills:threejs-game-director` ↳ `threejs-game-skills:threejs-gameplay-systems` | 5/5 | 33.2분 | $5.53 | 76 | 125.9k | 3 |
| [awesome-gamedev](docs/results/game-runner-brief/game-runner-brief__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 5/5 | 19.4분 | $4.04 | 47 | 98.9k | 1 |

### game-shooter-full — 아래 기획서대로 3D 탑다운 슈터의 첫 플레이어블 빌드를 만들어줘. 나는 이 게임의 기획자이고, 이 문서는 개발에 넘기는 1차 사양이야. 수치는 출발점이니 손맛을 위해 조금 조정해도 되지만, 바꿨다면 마지막 답변에 무엇을 왜 바꿨는지 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-shooter-full/game-shooter-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 14/14 | 29.8분 | $4.37 | 63 | 123.7k | 1 |
| [threejs-skills](docs/results/game-shooter-full/game-shooter-full__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` | 14/14 | 38.4분 | $5.31 | 69 | 123.4k | 1 |
| [threejs-graphics](docs/results/game-shooter-full/game-shooter-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-procedural-vfx` | 14/14 | 43.1분 | $8.41 | 104 | 203.2k | 1 |
| [threejs-graphics](docs/results/game-shooter-full/game-shooter-full__threejs-graphics__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-procedural-geometry` ↳ `threejs-graphics:threejs-procedural-vfx` ↳ `threejs-graphics:threejs-camera-direction` ↳ `threejs-graphics:threejs-lighting-and-gi` ↳ `threejs-graphics:threejs-bloom` ↳ `threejs-graphics:threejs-exposure-color-grading` ↳ `threejs-graphics:threejs-image-pipeline` ↳ `threejs-graphics:threejs-procedural-materials` ↳ `threejs-graphics:threejs-procedural-animation` ↳ `threejs-graphics:threejs-visual-validation` ↳ `threejs-graphics:threejs-shadow-systems` | 14/14 | 162.0분 | $41.97 | 494 | 704.1k | 1 |
| [threejs-game-skills](docs/results/game-shooter-full/game-shooter-full__threejs-game-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-game-skills:threejs-game-director` | 14/14 | 43.9분 | $8.88 | 90 | 190.2k | 2 |
| [threejs-game-skills](docs/results/game-shooter-full/game-shooter-full__threejs-game-skills__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-game-skills:threejs-game-director` ↳ `threejs-game-skills:threejs-gameplay-systems` ↳ `threejs-game-skills:threejs-aaa-graphics-builder` ↳ `threejs-game-skills:threejs-aaa-vfx-builder` ↳ `threejs-game-skills:threejs-game-ui-designer` ↳ `threejs-game-skills:threejs-qa-release` | 14/14 | 226.3분 | $45.66 | 553 | 752.1k | 3 |
| [awesome-gamedev](docs/results/game-shooter-full/game-shooter-full__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 14/14 | 32.2분 | $6.42 | 64 | 153.8k | 1 |

### scene-dragon-brief — 구름 위로 솟은 산꼭대기에서 천 년 동안 잠들어 있던 용이 깨어나는 장면을 만들어줘. 해가 떠오르면 용이 눈을 뜨고, 날개를 펴고, 하늘로 날아올라. 장엄하고 영화 같은 분위기면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-dragon-brief/scene-dragon-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 36.0분 | $7.62 | 113 | 186.6k | 1 |
| [baseline](docs/results/scene-dragon-brief/scene-dragon-brief__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 141.3분 | $35.83 | 429 | 676.2k | 1 |
| [threejs-skills](docs/results/scene-dragon-brief/scene-dragon-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` | – | 31.7분 | $7.42 | 83 | 174.0k | 1 |
| [threejs-graphics](docs/results/scene-dragon-brief/scene-dragon-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-volumetric-clouds` ↳ `threejs-graphics:threejs-terrain-and-landscapes` ↳ `threejs-graphics:threejs-camera-direction` | – | 42.8분 | $11.08 | 104 | 225.1k | 1 |
| [threejs-cinematic](docs/results/scene-dragon-brief/scene-dragon-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 44.7분 | $12.36 | 118 | 224.1k | 1 |
| [threejs-cinematic](docs/results/scene-dragon-brief/scene-dragon-brief__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 139.7분 | $37.63 | 438 | 658.2k | 1 |

### scene-temple-full — 아래 연출 콘티대로 20초짜리 실시간 3D 원테이크 장면을 만들어줘. 나는 이 장면의 연출자이고, 이 문서는 촬영과 조명 팀에 넘기는 카메라 동선표야. 시간과 렌즈 값은 지켜 주고, 화면이 더 좋아지는 작은 조정은 해도 되지만 바꿨다면 마지막 답변에 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-temple-full/scene-temple-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 39.3분 | $7.83 | 54 | 229.6k | 1 |
| [baseline](docs/results/scene-temple-full/scene-temple-full__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 138.1분 | $39.85 | 486 | 700.9k | 1 |
| [threejs-skills](docs/results/scene-temple-full/scene-temple-full__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | – | 46.4분 | $11.44 | 120 | 259.9k | 1 |
| [threejs-graphics](docs/results/scene-temple-full/scene-temple-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-camera-direction` | – | 56.2분 | $12.27 | 105 | 300.7k | 1 |
| [threejs-cinematic](docs/results/scene-temple-full/scene-temple-full__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 49.0분 | $10.00 | 76 | 231.1k | 1 |
| [threejs-cinematic](docs/results/scene-temple-full/scene-temple-full__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 120.2분 | $33.91 | 392 | 582.2k | 1 |

### game-runner-full — 아래 기획서대로 3D 러너 게임의 첫 플레이어블 빌드를 만들어줘. 나는 이 게임의 기획자이고, 이 문서는 개발에 넘기는 1차 사양이야. 수치는 출발점이니 손맛을 위해 조금 조정해도 되지만, 바꿨다면 마지막 답변에 무엇을 왜 바꿨는지 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-runner-full/game-runner-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 12/12 | 16.5분 | $3.38 | 56 | 96.1k | 1 |
| [threejs-graphics](docs/results/game-runner-full/game-runner-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-bloom` | 12/12 | 23.6분 | $4.93 | 51 | 132.7k | 1 |
| [threejs-game-skills](docs/results/game-runner-full/game-runner-full__threejs-game-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-game-skills:threejs-game-director` | 12/12 | 58.8분 | $9.02 | 122 | 186.1k | 1 |
| [threejs-game-skills · FSS](docs/results/game-runner-full/game-runner-full__threejs-game-skills__opus__high__fss/meta.json) | Opus 5.5 | high | 성공 | `/threejs-game-skills:threejs-game-director` | 12/12 | 225.1분 | $44.21 | 632 | 675.8k | 3 |
| [threejs-game-skills](docs/results/game-runner-full/game-runner-full__threejs-game-skills__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-game-skills:threejs-game-director` ↳ `threejs-game-skills:threejs-gameplay-systems` ↳ `threejs-game-skills:threejs-aaa-graphics-builder` ↳ `threejs-game-skills:threejs-game-ui-designer` ↳ `threejs-game-skills:threejs-aaa-vfx-builder` ↳ `threejs-game-skills:threejs-qa-release` | 11/12 | 176.4분 | $44.71 | 489 | 792.3k | 2 |
| [awesome-gamedev](docs/results/game-runner-full/game-runner-full__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 12/12 | 34.9분 | $5.61 | 61 | 141.6k | 1 |

### game-shooter-brief — 고장 난 우주정거장 갑판에서 몰려드는 폭주 드론 떼를 3분 동안 막아 내는 3D 탑다운 슈터 게임을 만들어줘. 위에서 내려다보는 시점으로 움직이며 쏘고, 시간이 지날수록 드론이 더 많고 강해져. 조작과 세부 규칙은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-shooter-brief/game-shooter-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 5/5 | 19.1분 | $4.32 | 39 | 126.3k | 1 |
| [threejs-graphics](docs/results/game-shooter-brief/game-shooter-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-procedural-vfx` | 5/5 | 43.6분 | $6.72 | 70 | 153.1k | 1 |
| [awesome-gamedev](docs/results/game-shooter-brief/game-shooter-brief__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 5/5 | 24.5분 | $5.03 | 46 | 130.0k | 1 |

### game-siege-brief — 중세 성을 투석기로 공격하는 3D 물리 퍼즐 게임을 만들어줘. 정해진 개수의 돌을 던져 성탑을 무너뜨리고, 탑 위의 깃발을 땅에 떨어뜨리면 스테이지를 깨. 스테이지는 몇 개 있으면 좋겠어. 조작과 세부 규칙은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-siege-brief/game-siege-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 5/5 | 13.8분 | $2.62 | 51 | 73.4k | 1 |
| [threejs-graphics](docs/results/game-siege-brief/game-siege-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 5/5 | 47.3분 | $8.26 | 92 | 175.6k | 1 |
| [awesome-gamedev](docs/results/game-siege-brief/game-siege-brief__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 5/5 | 32.2분 | $5.31 | 84 | 109.5k | 1 |

### game-siege-full — 아래 기획서대로 3D 물리 퍼즐 게임의 첫 플레이어블 빌드를 만들어줘. 나는 이 게임의 기획자이고, 이 문서는 개발에 넘기는 1차 사양이야. 수치는 출발점이니 손맛을 위해 조금 조정해도 되지만, 바꿨다면 마지막 답변에 무엇을 왜 바꿨는지 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/game-siege-full/game-siege-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 10/10 | 38.5분 | $9.32 | 101 | 208.7k | 1 |
| [threejs-graphics](docs/results/game-siege-full/game-siege-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | 10/10 | 39.5분 | $9.24 | 125 | 205.3k | 1 |
| [awesome-gamedev](docs/results/game-siege-full/game-siege-full__awesome-gamedev__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/gamedev:game-loop` | 10/10 | 35.0분 | $8.70 | 84 | 186.5k | 1 |

### scene-dragon-full — 아래 연출 콘티대로 20초짜리 실시간 3D 장면을 만들어줘. 나는 이 장면의 연출자이고, 이 문서는 촬영과 조명 팀에 넘기는 숏 리스트야. 시간과 렌즈 값은 지켜 주고, 화면이 더 좋아지는 작은 조정은 해도 되지만 바꿨다면 마지막 답변에 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-dragon-full/scene-dragon-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 47.3분 | $11.51 | 91 | 272.4k | 1 |
| [baseline](docs/results/scene-dragon-full/scene-dragon-full__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 183.7분 | $45.46 | 506 | 830.1k | 1 |
| [threejs-graphics](docs/results/scene-dragon-full/scene-dragon-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | – | 50.5분 | $11.32 | 140 | 248.3k | 1 |
| [threejs-cinematic](docs/results/scene-dragon-full/scene-dragon-full__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 132.0분 | $34.19 | 328 | 666.9k | 1 |

### scene-chilseok-brief — 칠석 밤, 까치와 까마귀가 은하수 위에 다리를 놓고 견우와 직녀가 그 다리 위에서 일 년 만에 만나는 장면을 만들어줘. 우리 옛이야기다운 분위기면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-chilseok-brief/scene-chilseok-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 19.6분 | $3.80 | 71 | 104.0k | 1 |
| [baseline](docs/results/scene-chilseok-brief/scene-chilseok-brief__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 88.7분 | $24.20 | 261 | 498.7k | 1 |
| [threejs-graphics](docs/results/scene-chilseok-brief/scene-chilseok-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-camera-direction` ↳ `threejs-graphics:threejs-bloom` | – | 20.4분 | $4.23 | 41 | 114.7k | 1 |
| [threejs-cinematic](docs/results/scene-chilseok-brief/scene-chilseok-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 18.5분 | $4.10 | 46 | 106.3k | 1 |
| [threejs-cinematic](docs/results/scene-chilseok-brief/scene-chilseok-brief__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 86.6분 | $28.68 | 215 | 495.0k | 3 |

### scene-chilseok-full — 아래 연출 콘티대로 20초짜리 실시간 3D 장면을 만들어줘. 나는 이 장면의 연출자이고, 이 문서는 아트와 촬영 팀에 넘기는 숏 리스트야. 시간과 렌즈 값은 지켜 주고, 화면이 더 좋아지는 작은 조정은 해도 되지만 바꿨다면 마지막 답변에 적어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-chilseok-full/scene-chilseok-full__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 37.5분 | $8.95 | 84 | 217.1k | 1 |
| [baseline](docs/results/scene-chilseok-full/scene-chilseok-full__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 76.0분 | $21.50 | 168 | 420.5k | 1 |
| [threejs-graphics](docs/results/scene-chilseok-full/scene-chilseok-full__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | – | 39.9분 | $9.72 | 151 | 219.9k | 1 |
| [threejs-cinematic](docs/results/scene-chilseok-full/scene-chilseok-full__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 53.3분 | $11.78 | 97 | 249.8k | 1 |
| [threejs-cinematic](docs/results/scene-chilseok-full/scene-chilseok-full__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 153.4분 | $40.45 | 446 | 711.4k | 1 |

### scene-temple-brief — 밀림 속 고대 신전 입구에서 안쪽 보물실까지 카메라가 한 번도 끊기지 않고 들어가는 원테이크 장면을 만들어줘. 긴장감 있게 들어가다가 보물을 비추며 끝나. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-temple-brief/scene-temple-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 22.8분 | $4.17 | 32 | 124.1k | 1 |
| [baseline](docs/results/scene-temple-brief/scene-temple-brief__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 82.6분 | $24.60 | 152 | 445.7k | 1 |
| [threejs-graphics](docs/results/scene-temple-brief/scene-temple-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-camera-direction` ↳ `threejs-graphics:threejs-procedural-architecture` ↳ `threejs-graphics:threejs-procedural-vegetation` ↳ `threejs-graphics:threejs-lighting-and-gi` | – | 39.3분 | $9.94 | 145 | 212.0k | 1 |
| [threejs-cinematic](docs/results/scene-temple-brief/scene-temple-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 37.9분 | $9.86 | 94 | 210.4k | 1 |
| [threejs-cinematic](docs/results/scene-temple-brief/scene-temple-brief__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 192.2분 | $46.17 | 541 | 766.1k | 3 |

### scene-neon-brief — 비가 내리는 밤, 네온 간판이 빽빽한 미래 도시의 뒷골목 장면을 만들어줘. 젖은 바닥에 네온이 비치고, 머리 위로 비행 차량이 지나가. 쓸쓸하고 어두운 SF 누아르 분위기면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-neon-brief/scene-neon-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 19.6분 | $4.36 | 54 | 113.5k | 1 |
| [baseline](docs/results/scene-neon-brief/scene-neon-brief__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 155.3분 | $40.30 | 422 | 735.4k | 1 |
| [threejs-skills](docs/results/scene-neon-brief/scene-neon-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | – | 14.9분 | $3.07 | 30 | 85.7k | 1 |
| [threejs-graphics](docs/results/scene-neon-brief/scene-neon-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-precipitation-surfaces` ↳ `threejs-graphics:threejs-lighting-and-gi` | – | 23.1분 | $5.40 | 62 | 130.9k | 1 |
| [threejs-cinematic](docs/results/scene-neon-brief/scene-neon-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 23.1분 | $5.14 | 47 | 130.8k | 1 |
| [threejs-cinematic](docs/results/scene-neon-brief/scene-neon-brief__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 83.4분 | $22.19 | 168 | 454.1k | 2 |

### scene-earbuds-brief — 새로 나오는 무선 이어폰 "결 버즈 2"의 20초짜리 제품 광고 장면을 만들어줘. 어두운 스튜디오에서 제품이 빛을 받으며 돌고, 고급스럽고 세련된 느낌이었으면 해. 제품 이름과 짧은 광고 문구도 화면에 넣어줘. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-earbuds-brief/scene-earbuds-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 13.1분 | $2.67 | 51 | 64.5k | 1 |
| [baseline](docs/results/scene-earbuds-brief/scene-earbuds-brief__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 67.1분 | $17.81 | 207 | 373.5k | 1 |
| [threejs-skills](docs/results/scene-earbuds-brief/scene-earbuds-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | – | 11.0분 | $2.48 | 66 | 55.4k | 1 |
| [threejs-graphics](docs/results/scene-earbuds-brief/scene-earbuds-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-procedural-geometry` | – | 21.4분 | $4.47 | 55 | 111.1k | 1 |
| [threejs-cinematic](docs/results/scene-earbuds-brief/scene-earbuds-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 12.8분 | $2.79 | 40 | 72.6k | 1 |
| [threejs-cinematic](docs/results/scene-earbuds-brief/scene-earbuds-brief__threejs-cinematic__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 112.9분 | $25.18 | 341 | 463.2k | 2 |

### scene-penguin-brief — 배고픈 꼬마 펭귄이 얼음 구멍 옆의 생선 한 마리를 잡으려다 엉뚱하게 실패하는 20초짜리 코미디 애니메이션 장면을 만들어줘. 귀엽고 통통 튀는 만화 같은 느낌이었으면 해. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-penguin-brief/scene-penguin-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 23.3분 | $3.80 | 45 | 102.3k | 1 |
| [baseline](docs/results/scene-penguin-brief/scene-penguin-brief__baseline__opus-5.6__max/meta.json) | Opus 5.6 | max | 성공 | – | – | 99.5분 | $27.24 | 307 | 516.7k | 1 |
| [threejs-skills](docs/results/scene-penguin-brief/scene-penguin-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-materials` | – | 15.7분 | $3.25 | 36 | 89.8k | 1 |
| [threejs-graphics](docs/results/scene-penguin-brief/scene-penguin-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` | – | 23.1분 | $5.37 | 76 | 138.4k | 1 |
| [threejs-cinematic](docs/results/scene-penguin-brief/scene-penguin-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 22.2분 | $4.52 | 61 | 114.5k | 1 |

### scene-abstract-brief — 글자나 인물 없이 도형과 빛과 색만으로 이루어진 20초짜리 추상 모션 그래픽 장면을 만들어줘. 들리지 않는 음악에 맞춰 움직이는 것처럼 리듬감이 있으면 좋겠어. 카메라와 연출은 알아서 정해줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [baseline](docs/results/scene-abstract-brief/scene-abstract-brief__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | – | 13.6분 | $2.53 | 39 | 69.7k | 1 |
| [threejs-skills](docs/results/scene-abstract-brief/scene-abstract-brief__threejs-skills__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `threejs-skills:threejs-fundamentals` ↳ `threejs-skills:threejs-postprocessing` | – | 9.9분 | $2.13 | 40 | 50.1k | 1 |
| [threejs-graphics](docs/results/scene-abstract-brief/scene-abstract-brief__threejs-graphics__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-graphics:threejs-skill-router` ↳ `threejs-graphics:threejs-bloom` | – | 12.3분 | $2.80 | 61 | 63.9k | 1 |
| [threejs-cinematic](docs/results/scene-abstract-brief/scene-abstract-brief__threejs-cinematic__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/threejs-cinematic:threejs-cinematic-scenes` | – | 8.6분 | $1.78 | 21 | 49.3k | 1 |

<!-- RESULTS:END -->

## 현재까지 관찰

다이어그램은 다섯 조건을 3회씩, 나머지 스킬 네 변형을 2회씩 실행했습니다. 와이어프레임을 뺀 다른 여섯 웹 프롬프트는 모델만 쓴 Opus `high`를 2회 실행했습니다. 그 밖에는 모두 1회라, 추천이 아니라 관찰입니다. 프롬프트별 자세한 메모는 [notes/](notes/)와 갤러리의 프롬프트 설명에 있습니다.

- **GPT `xhigh` 결과를 추가하기 전의 자동 평가 (2026-12-23 – 28, Opus 5.5 `high`, 웹 페이지 95회)**: 채점 비용은 $17.76입니다. 아래 비교에서 반복한 조건은 평균으로 견줍니다. 전체 110회의 점수와 근거는 갤러리 평가 탭과 위 표의 "평가" 열에 있습니다.
  - **반복하면 점수가 크게 흔들립니다.** 다이어그램에서 같은 조건을 3회 돌리면 Opus `low`는 67 · 94 · 90점, diagram-design은 82 · 79 · 91점이었습니다. Opus `high`(91 · 94 · 91)와 Sonnet `high`(88 · 91 · 91)는 비교적 고르게 나왔습니다. 2회 돌린 조건에서는 effective-html-diagram(85 · 94)과 데이터 차트의 Opus `high`(89.5 · 97)가 크게 달랐고, 나머지는 차이가 6점 이하였습니다. 1회 실행끼리 10점 안쪽 차이는 우열로 보기 어렵습니다.
  - **스킬이 모델만 쓴 Opus `high`보다 높았던 곳**: 와이어프레임(effective-html-wireframe · auto +8.5), 데이터 차트(visual-explainer +6.8, 단 이 실행은 100점으로 고정한 기준 예시), 저장소 다이어그램(diagram-design +3, visual-explainer +2), 랜딩의 effective-html(+2.8).
  - **낮았던 곳**: 다이어그램(archify −13.5, auto −12.5, diagram-design −8, visual-explainer −7, effective-html-diagram −2.5), Mermaid(archify −10.5, visual-explainer −14.5), 랜딩(taste-skill −6.8, taste-skill을 고른 auto −11.3), 설명 페이지의 archify(−21).
  - **카테고리 평균**: 설계도는 모델만 쓴 Opus `high`(88.8)와 `medium`(88.6)이 거의 같고, Sonnet `high`와 diagram-design이 86.7입니다. UX/UI 설계는 effective-html(92.8), 모델만 쓴 Sonnet `high`(91.2), Opus `high`(89.1) 순입니다.
  - **effort를 올려서 점수가 뚜렷이 오른 것은 `low`에서 `medium`으로 갈 때뿐입니다.** 아래 여섯 프롬프트를 같은 버전으로 돌린 평균은 Opus `low` 80.9, `medium` 89.0, `high` 91.7점입니다. 같은 버전으로 반복한 다이어그램에서는 그 차이도 없었습니다(`low` 94 · 90, `medium` 94 · 94, `high` 94 · 91). `high` 위로는 와이어프레임이 `high` 85.5, `xhigh` 90, `max` 86점이고, 다이어그램 `max`는 81점으로 `high`(평균 92)보다 낮았습니다.
  - **비용 대비**: 모델만 쓴 Sonnet `high`는 UX/UI 평균 91.2점을 실행당 평균 $0.80에, 데이터 차트 94점을 $0.23에 냈습니다. Haiku는 설명 페이지 93점을 $0.03에 냈습니다.

- **게임 · 애니메이션 장면 (2026-12-25 – 2027-01-03, 80회)**: 59회는 Opus 5.5 `high`이고 21회는 Opus 5.6 `max`입니다. 조건마다 한 번씩 돌렸습니다. 두 매체는 채점하지 않습니다([ADR 0009](docs/adr/0009-games-and-scenes-are-not-scored.md)). 아래에는 시간 · 비용 · 측정값과 직접 열어 확인한 것만 적습니다. 어느 결과가 나은지는 갤러리에서 실제로 열어 보거나 토너먼트로 골라 보세요.
  - **스킬을 쓰면 대체로 더 오래 걸리고 비용도 더 듭니다.** 게임 여섯 프롬프트의 평균 비용은 기준선 $4.47, awesome-gamedev $5.85, threejs-graphics $7.00입니다. 장르 폭의 간단한 요청에서는 차이가 작고, threejs-skills는 기준선보다 적게 썼습니다.
  - **게임 28회 가운데 27회는 자동 검사에서 요구 항목을 모두 채웠습니다.** 나머지 하나는 러너 · 구체적의 Opus 5.6 threejs-game-skills로 11/12입니다. 목숨을 글자 없이 여우 얼굴 그림 세 개로 보여 줘서 낱말 검사가 찾지 못했고, 실제 화면에는 있습니다. 28회 모두 평균 58.9fps 이상이고, 콘솔 오류와 빈 화면이 없습니다.
  - **게임의 Opus 5.6 `max` 실행 4회는 같은 조합의 Opus 5.5 `high`보다 시간 3.0–6.1배 · 비용 5.0–8.8배가 들었습니다.** threejs-graphics의 러너 · 간단은 5.5 `high`가 19.9분 · $4.47, 5.6 `max`가 122.0분 · $39.44이고, 드론 슈터 · 구체적은 43.1분 · $8.41과 162.0분 · $41.97입니다. threejs-game-skills의 드론 슈터 · 구체적은 43.9분 · $8.88과 226.3분 · $45.66이고, 러너 · 구체적은 58.8분 · $9.02와 176.4분 · $44.71입니다. 네 번 모두 5.6이 화면을 더 촘촘하게 그렸습니다. 러너 · 간단은 나뭇잎 · 풀 · 자갈길까지, 러너 · 구체적은 돌을 깐 길과 석등까지, 슈터는 갑판의 구역 표시와 상자마다 다른 이름까지 있습니다. 5.5는 세 게임에서 멈춤이 있습니다. 러너 · 간단은 시작을 누른 뒤 약 0.5초, 러너 · 구체적은 첫 충돌에서 0.15–0.2초, threejs-game-skills의 드론 슈터는 첫 웨이브와 보스전 초반에 0.8–1.5초씩 여러 번입니다. 5.6은 네 번 모두 눈에 띄게 멈추지 않습니다. 다만 5.5는 하위 스킬을 0 · 1 · 0 · 0개, 5.6은 14 · 11 · 5 · 5개 불렀습니다. 모델 · effort · 스킬을 쓴 정도가 함께 달라서 어느 것 때문인지는 가릴 수 없습니다. 자세한 관찰은 [notes/game-runner-brief.md](notes/game-runner-brief.md) · [notes/game-shooter-full.md](notes/game-shooter-full.md) · [notes/game-runner-full.md](notes/game-runner-full.md)에 있습니다.
  - **하위 스킬을 차례로 부른 첫 FSS 실행은 기본 실행보다 시간 3.8배 · 비용 4.9배가 들었습니다.** 러너 · 구체적의 threejs-game-skills로, 기본은 58.8분 · $9.02, FSS는 7단계에 225.1분 · $44.21입니다. 두 실행이 59분 동안 함께 돌아 시간은 대략입니다. FSS 쪽은 첫 충돌에서 프레임이 끊기지 않고(기본은 0.15초), 첫 장애물마다 조작 안내가 나옵니다. 다만 FSS의 첫 단계가 끝났을 때 화면이 이미 최종 결과와 비슷했으므로, 그림의 차이를 모두 뒤쪽 단계 덕으로 볼 수는 없습니다. 자세한 관찰은 [notes/game-runner-full.md](notes/game-runner-full.md)에 있습니다.
  - **장면의 Opus 5.6 `max` 실행 가운데 견줄 수 있는 16회는 같은 조합의 Opus 5.5 `high`보다 시간 2.0–8.8배 · 비용 2.4–9.2배가 들었습니다.** 용 · 간단의 기준선은 5.5 `high`가 36.0분 · $7.62, 5.6 `max`가 141.3분 · $35.83이고, threejs-cinematic은 44.7분 · $12.36과 139.7분 · $37.63입니다. 용 · 구체적의 기준선은 47.3분 · $11.51과 183.7분 · $45.46입니다. 용 · 구체적의 threejs-cinematic은 5.6이 132분 · $34.19이고, 5.5는 시간 상한에 걸려 결과가 없습니다. 칠석 · 간단의 기준선은 19.6분 · $3.80과 88.7분 · $24.20이고, threejs-cinematic은 18.5분 · $4.10과 86.6분 · $28.68입니다. 칠석 · 구체적의 기준선은 37.5분 · $8.95와 76.0분 · $21.50이고, threejs-cinematic은 53.3분 · $11.78과 153.4분 · $40.45입니다. 사원 · 간단의 기준선은 22.8분 · $4.17과 82.6분 · $24.60이고, threejs-cinematic은 37.9분 · $9.86과 192.2분 · $46.17입니다. 사원 · 구체적의 기준선은 39.3분 · $7.83과 138.1분 · $39.85이고, threejs-cinematic은 49.0분 · $10.00과 120.3분 · $33.91입니다. 네온의 기준선은 19.6분 · $4.36과 155.3분 · $40.30이고, threejs-cinematic은 23.1분 · $5.14와 83.4분 · $22.19입니다. 이어폰의 기준선은 13.1분 · $2.67과 67.1분 · $17.81이고, threejs-cinematic은 12.8분 · $2.79와 112.9분 · $25.18입니다. 펭귄의 기준선은 23.3분 · $3.80과 99.5분 · $27.24입니다. 용 · 간단의 네 실행은 모두 해돋이, 눈동자 클로즈업, 역광 속에서 펴는 날개, 해 쪽으로 날아가는 비행 순서로 이어집니다. 제목도 "천 년의 잠"으로 같은데, 5.6의 threejs-cinematic은 화면에 띄우지 않습니다. 용 · 간단의 5.6 두 실행은 용의 몸에 쌓인 눈, 감긴 눈꺼풀, 크기가 제각각인 비늘을 그렸습니다. 용 · 간단 기준선의 평균 fps는 5.5가 55, 5.6이 60입니다. 용 · 간단 threejs-cinematic은 5.5가 46.4이고, 5.6은 내장 GPU에서 일부러 30으로 그립니다. 용 · 구체적의 기준선 두 실행은 콘티의 숏 시각과 렌즈 값을 그대로 지켰고, 숏 2의 초점 이동이 보이며, 둘 다 60fps입니다. 용의 모습은 달라서 5.5는 다리 없는 뱀 모양이고, 5.6은 네 발이 있어 뒷다리로 일어서며 날개를 폅니다. 칠석 · 간단의 기준선 두 실행은 이야기의 순서가 같습니다. 5.5는 컷 없이 이어지며 자막으로 이야기를 들려주고, 5.6은 여러 숏으로 나누고 글자는 제목과 도장만 띄웁니다. 칠석 · 간단의 threejs-cinematic은 5.5의 인물이 원통을 이은 인형 같은데, 5.6은 사람에 더 가깝고 한복 주름, 초가와 정자까지 그렸습니다. 칠석 · 구체적의 기준선 두 실행은 숏 시각과 렌즈 값을 콘티대로 지켰습니다. 5.5의 인물은 여기서도 인형 같고, 5.6은 이목구비와 손가락, 먹선으로 그린 옷 주름이 있습니다. threejs-cinematic도 5.5는 인형 같고, 5.6은 가는 먹선과 옅은 색으로 그린 옛 인물화 같습니다. 사원 · 간단의 기준선 두 실행은 횃불 복도와 낮은 틈을 지나 황금상 앞에서 끝나는 흐름이 같습니다. 5.5의 신전은 벽돌 무늬를 입힌 평평한 벽이고, 5.6은 돌 얼굴 모양의 문과 벽의 부조, 젖은 바닥의 반사까지 그렸습니다. threejs-cinematic은 5.5가 통로 끝의 금빛을 처음부터 보여 주고, 5.6은 어둠 속에서 천장이 열린 뒤에야 보물을 드러냅니다. 사원 · 구체적의 기준선 두 실행은 콘티의 8–12초가 그대로는 불가능하다는 것을 모두 알아챘습니다. 다가가면서 시야각을 좁히면 돌문이 커지기 때문입니다. 5.5는 시야각을 반대로 넓혔고, 5.6은 시야각을 지키려고 돌문을 뒤로 물렸습니다. threejs-cinematic도 두 모델이 같은 방법으로 갈렸습니다. 보물은 5.5가 성배, 5.6이 청록 테두리를 두른 황금 해 얼굴입니다. 네온의 기준선은 5.5가 골목을 컷 없이 나아가고, 5.6은 빈 택시가 혼자 걷는 사람을 비추고 지나가는 이야기를 여러 화면으로 나눠 보여 줍니다. threejs-cinematic의 5.6도 같은 이야기인데, 골목 끝의 큰 달이 마지막에 광고판으로 드러납니다. 이어폰의 기준선은 5.5가 흔한 막대형 이어폰이고, 5.6은 제품 이름의 "결"을 자개 빛 물결 줄무늬로 옮겼습니다. threejs-cinematic의 5.6도 결무늬를 이어폰과 케이스, 바닥에 새겼는데 모양은 은빛 금속의 막대형이고, 5.5에 없는 케이스가 나옵니다. 펭귄의 기준선은 둘 다 펭귄이 몸을 날렸다가 미끄러지고 생선에게 당하는 이야기입니다. 5.5의 생선은 튀어 올라 피한 뒤 물을 쏘고, 5.6의 생선은 죽은 척하다 일어나 펭귄을 구멍에 밀어 넣습니다. 자세한 관찰은 [notes/scene-dragon-brief.md](notes/scene-dragon-brief.md) · [notes/scene-dragon-full.md](notes/scene-dragon-full.md) · [notes/scene-chilseok-brief.md](notes/scene-chilseok-brief.md) · [notes/scene-chilseok-full.md](notes/scene-chilseok-full.md) · [notes/scene-temple-brief.md](notes/scene-temple-brief.md) · [notes/scene-temple-full.md](notes/scene-temple-full.md) · [notes/scene-neon-brief.md](notes/scene-neon-brief.md) · [notes/scene-earbuds-brief.md](notes/scene-earbuds-brief.md) · [notes/scene-penguin-brief.md](notes/scene-penguin-brief.md)에 있습니다.
  - **장면 52회는 모두 클릭 없이 재생되고 20초 뒤 처음으로 돌아갑니다.** 콘솔 오류는 없습니다. 갤러리에 적힌 값으로는 네 실행만 50fps보다 낮습니다: 사원 · 간단의 threejs-graphics 35.2, 네온의 Opus 5.5 threejs-cinematic 41.2, 사원 · 간단의 threejs-cinematic 44.6, 용 · 간단의 Opus 5.5 threejs-cinematic 46.4. fps는 내장 Intel GPU로 쟀습니다. 이 컴퓨터에는 RTX 5090도 있지만 화면 없는 Chrome은 내장 GPU를 씁니다.
  - **갤러리의 fps가 실제로 그린 프레임보다 높은 실행이 둘 있습니다.** 하네스는 브라우저가 보내는 프레임 신호를 세므로, 페이지가 건너뛴 프레임도 들어갑니다. 게임과 장면 68회에서 실제로 그린 프레임을 따로 세어 보니 66회는 같았습니다. 용 · 간단의 Opus 5.6 threejs-cinematic은 신호가 초당 60번인데 30장만 그리고, 사원 · 간단의 threejs-graphics는 다시 쟀을 때 37–39번에 31–33장을 그렸습니다.
  - **네온 골목의 threejs-graphics에는 결함이 있습니다.** 2초 뒤부터 커다란 검은 면이 화면을 거의 다 가립니다. 캡처 도구 없이 실시간으로 열어도, RTX 5090으로 열어도 똑같습니다.
  - **Opus 5.5 `high`의 threejs-cinematic은 용 · 구체적을 60분 상한 안에 끝내지 못했습니다.** 같은 조건으로 두 번 돌려 두 번 다 걸렸습니다. 상한을 두지 않은 Opus 5.6 `max`는 132분에 끝냈습니다.
  - **사원 콘티에는 함께 지킬 수 없는 조건이 있습니다.** 카메라가 다가가면서 시야각을 70°에서 30°로 좁히면 돌문이 몇 배로 커집니다. 네 변형 모두 시야각을 거꾸로 바꿔 돌문 크기를 지키고, 마지막 답변에 까닭을 적었습니다.
  - **찍은 화면에는 중요한 순간이 빠질 수 있습니다.** 공성전 여섯 실행은 정해진 입력으로 쏜 돌이 모두 빗나가 탑이 무너지는 모습이 없습니다. 칠석 · 구체적의 Opus 5.5 실행은 15초와 17초가 한 사람의 등 뒤라 손을 맞잡는 모습이 보이지 않지만, 실제 페이지에서는 16초에 또렷이 보입니다. 이어폰의 Opus 5.5 세 스킬 실행은 숏 사이의 암전이 한 장씩 찍혔습니다. 사원 · 간단의 Opus 5.6 threejs-cinematic은 처음에 로딩 화면만 세 장 찍혀 한 번 다시 찍었고, 지금도 2초 화면은 로딩 중입니다.

  실행 한 번의 평균 시간과 비용입니다. 괄호 안은 실행 횟수이고, 횟수가 다르면 돌린 프롬프트도 다릅니다. FSS 1회와 Opus 5.6 `max` 21회는 넣지 않았습니다.

  | 변형 | 게임 | 장면 (용 · 칠석 · 사원) | 장면 (장르 폭) |
  |---|---|---|---|
  | 기준선 | 22.0분 · $4.47 (6회) | 33.8분 · $7.31 (6회) | 17.4분 · $3.34 (4회) |
  | threejs-graphics | 36.1분 · $7.00 (6회) | 41.5분 · $9.76 (6회) | 20.0분 · $4.51 (4회) |
  | threejs-skills | 28.1분 · $4.45 (2회) | 39.0분 · $9.43 (2회) | 12.9분 · $2.73 (4회) |
  | threejs-cinematic | – | 40.7분 · $9.62 (5회) | 16.7분 · $3.56 (4회) |
  | awesome-gamedev | 29.7분 · $5.85 (6회) | – | – |
  | threejs-game-skills | 45.3분 · $7.81 (3회) | – | – |

- **다이어그램, 같은 버전끼리 비교**: 다섯 조건을 Claude Code 2.1.351로 2회씩 다시 돌린 평균은 Opus `low` 3.7분 · $0.93, `medium` 4.5분 · $1.02, `high` 7.8분 · $1.99, Sonnet `high` 3.3분 · $0.60, diagram-design 5.6분 · $1.73입니다. 2026-12-28에 같은 버전으로 한 번씩 더 돌린 나머지 스킬은 auto 10.2분 · $2.49(이번에도 diagram-design을 고름), effective-html-diagram 13.6분 · $3.07, visual-explainer 16.2분 · $3.27, archify 23.0분 · $5.50입니다. 스킬 다섯 변형 가운데 모델만 쓴 Opus `high`보다 빠르고 싼 것은 diagram-design뿐이고, 점수가 앞선 것은 effective-html-diagram뿐입니다(94점, 모델만의 같은 버전 평균 92.5점). `low`와 `medium`은 거의 차이가 없고, `high`에서 시간 1.7배 · 비용 2배로 뜁니다. "모델만" 결과 여덟 장은 모두 토픽마다 가로줄을 긋는 배치, 번호 붙은 실패 경로 두 갈래, 경로별 보기 버튼을 갖췄고 1440px 안에 들어왔습니다. 첫 실행에서 라벨이 겹치고 화면 밖으로 넘쳤던 `low`도, 화면을 캡처해 확인한 반복 실행에서는 그림만 보고 `medium` · `high`와 구분하기 어려웠습니다. Sonnet은 세 번 모두 10/10이지만 그림 글자가 Opus보다 작습니다. 조건마다 2회라 작은 차이에는 의미를 두지 않습니다.
- **나머지 여섯 프롬프트, 모델·effort 비교 (2026-12-18, 같은 버전)**: 프로토타입 · 랜딩 · 설명 페이지 · Mermaid · 저장소 다이어그램 · 데이터 차트를 모델만 쓴 Sonnet · Haiku `high`와 Opus `low` · `medium`으로 한 번씩, 모두 24회 돌렸습니다 (Claude Code 2.1.351, 합계 $12.35). 24회 모두 요구한 동작 · 숫자 · 연결을 지켰습니다 (프로토타입은 직접 눌러 보고, 점수와 금액은 다시 계산하고, Mermaid와 저장소 다이어그램은 정답과 대조). 여섯 프롬프트 평균은 Opus `low` 1.5분 · $0.41, `medium` 4.4분 · $1.03, Sonnet `high` 3.1분 · $0.54, Haiku `high` 3.9분 · $0.08입니다. 차이는 정확도가 아니라 마무리에서 났습니다. Opus `low`는 Mermaid 원본을 그대로 붙여 Mermaid 라이브러리로 그리게 하고 0.6분에 끝내거나, 저장소 다이어그램을 틀보다 넓은 채로 두는 등 손을 덜 댔습니다. `medium`은 SVG를 직접 그리고, 상자를 누르면 근거 코드를 보여 주거나, 선 교차에 건너뛰기 표시를 넣는 등 장치를 더했습니다. 프로토타입의 대여일 수는 프롬프트가 셈법을 정하지 않아 갈렸습니다. Opus `low` · `medium`만 박 수로 세어 5–7일을 2일로 계산했고 (다른 결과는 3일), 이 셈법을 답변에 밝혔습니다. 절반 넘는 실행이 답변에서 브라우저로 직접 확인하지 않았다고 밝혔지만, 열어 보니 JS 오류는 없었습니다. 같은 버전의 Opus `high`는 아래 항목에 있습니다.
- **나머지 여섯 프롬프트, 같은 버전의 Opus `high` (2026-12-28)**: 모델만 쓴 Opus `high`를 2.1.351로 한 번씩 더 돌렸습니다(합계 $11.36). 평균은 8.0분 · $1.89 · 91.7점으로, `medium`(4.4분 · $1.03 · 89.0점)의 시간 · 비용 1.8배, Sonnet `high`(3.1분 · $0.54 · 90.8점)의 시간 2.6배 · 비용 3.5배입니다. 점수 차이는 3점 안쪽이라 우열로 보기 어렵습니다. 여섯 모두 요구 항목을 채웠고 JS 오류가 없습니다. 첫 실행(2.1.334 · 2.1.337)과 견주면 Mermaid(13.7 → 5.8분)와 저장소 다이어그램(12.5 → 7.6분)만 크게 빨라졌고, 프로토타입 · 랜딩은 거의 그대로이며, 데이터 차트는 조금 늘었습니다. 다이어그램에서 본 "반복하면 절반 이하"가 모든 프롬프트에 나타나지는 않았습니다. 랜딩의 기울어진 띠가 만드는 가로 넘침과, 저장소 다이어그램이 1440px보다 넓은 문제는 두 번 다 나왔습니다.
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
- **익명화**: 공개 전에 트랜스크립트와 산출물의 로컬 경로·사용자명을 `~`, `<work>`로, 로그인한 Claude 계정의 이메일 주소를 `[email]`로 바꾸고, 서명·머신 정보는 지웁니다.

## 자동 평가

- 카테고리마다 기준표로 실행마다 기준별 1–5점과 근거를 매기고, 가중치를 곱해 100점 만점 종합 점수를 냅니다. 웹 페이지는 카테고리 넷(설계도 · 설명 · 데이터 · UX/UI)에 기준이 5개씩, 슬라이드는 분야 넷에 6개씩입니다([`evals/rubrics.json`](evals/rubrics.json)). 게임과 애니메이션 장면은 채점하지 않습니다([ADR 0009](docs/adr/0009-games-and-scenes-are-not-scored.md)).
- 평가 모델은 Opus 5.5 `high`입니다(`npm run judge`, [`bench.config.json`](bench.config.json)의 `judge`). 어떤 모델이나 스킬로 만들었는지는 알려 주지 않습니다.
- 평가 모델이 보는 자료:
  - 1440px 첫 화면과 전체 화면 스크린샷, UX/UI는 390px 화면도
  - check 측정값과 자동 클릭 기록
  - 페이지 글과 정답 자료
  - 만든 모델의 마지막 답변
- 기술 완성도는 평가 모델이 아니라 check 측정값(가로 넘침, 잘린 글자, JS 오류, UX/UI의 390px 문제)으로 계산합니다.
- 웹 페이지는 카테고리마다 점수를 고정한 기준 예시 2–3개를 눈금으로 함께 줍니다. 표에서 †로 표시합니다.
- 슬라이드는 실행마다 3번 채점해 기준별 중앙값을 쓰고([ADR 0003](docs/adr/0003-slide-repeated-judging-and-late-anchors.md)), 기준 예시는 쓰지 않습니다. 76회를 기준 예시를 넣어 다시 채점해 보고 정했습니다([ADR 0012](docs/adr/0012-slides-judged-without-anchors.md)).
- 평가는 실행 폴더의 `eval.json`에 남깁니다. 평가 모델, effort, 사고 토큰, 지시문 · 기준표 버전을 함께 적습니다. 이 중 하나나 대표 HTML이 바뀌면 "평가 대기"가 되고 다시 채점합니다.

## 요구 항목 검사

[`checks/<프롬프트>.json`](checks/)에 프롬프트가 요구한 항목을 정규식으로 적어 두면, `npm run shots`(또는 `npm run check`)가 스크린샷 뒤에 브라우저로 결과 HTML을 열어 렌더된 글자에서 항목을 찾고 가로 넘침과 JS 오류를 기록합니다. 숨겨진 탭의 글자도 읽고, 결과가 여러 파일이면 모두 읽습니다. 아이콘만 있는 버튼처럼 이름이 `aria-label`·`title`·`alt`에 있는 요소도 셉니다. 1440px 화면에서 잘려 어떤 스크롤로도 볼 수 없는 글자(`clipped`)와 옆으로 스크롤해야 보이는 글자(`scrollX`)도 함께 셉니다. 무한 반복 애니메이션(티커)처럼 페이지가 스스로 움직여 보여 주는 글자와, 옆에서 기다리다 넘겨 보이는 패널의 글자는 세지 않습니다. 글자가 있는지만 보므로 빠진 것은 잡지만 잘못 그린 것은 못 잡습니다. 게임은 같은 입력을 넣으며 화면에 나온 글자에서 찾고, 없으면 페이지 코드의 한국어 글자에서 찾아 따로 표시합니다. 애니메이션 장면에는 요구 항목이 없습니다.

## 한계

- **대부분 1회 실행**입니다. 3회 돌린 것은 다이어그램의 다섯 조건, 2회 돌린 것은 다이어그램의 나머지 스킬 네 변형과 여섯 프롬프트의 모델만 쓴 Opus `high`뿐입니다. LLM 출력은 매번 달라서 한 번의 결과로 우열을 단정하기 어렵습니다.
- **실행 시기가 다릅니다.** Claude Code 버전이 실행마다 다를 수 있습니다 (각 `meta.json`의 `claudeVersion`). 버전이 다른 실행끼리는 시간과 비용을 대략으로만 비교하세요. 결론을 내리려면 `--repeat`로 반복하세요.
- **자동 평가는 한 모델의 판단입니다.**
  - 같은 결과물을 같은 조건으로 다시 채점해도 종합 점수가 4점쯤 달라질 수 있습니다.
  - 슬라이드 84회를 세 번씩 채점했더니 가장 높은 종합과 가장 낮은 종합이 평균 2.0점, 많게는 9점 달랐습니다. 트렌드 리포트가 평균 3.2점으로 가장 많이 흔들립니다. 표의 점수는 기준별 중앙값으로 낸 종합입니다.
  - 웹 페이지에서는 같은 과제의 기준 예시가 있으면, 그와 스타일이 다른 결과의 시각 완성도를 0.5점(종합 약 3점) 낮게 보는 경향이 시험 채점에서 보였습니다. 지시문으로 줄이려 했지만 남아 있습니다.
  - 점수 차가 몇 점뿐이면 우열로 읽지 말고, 갤러리의 **토너먼트**로 이름을 가린 채 직접 골라 보세요.
- 비용은 토큰 사용량을 API 단가로 환산한 값입니다. 구독 요금제로 돌렸다면 실제 청구액이 아닌 참고값입니다.
- 스킬은 사용자가 `claude plugin install`로 설치했을 때와 같은 상태로 씁니다 (추가 `npm install` 없음). 스킬이 선택적으로 쓰는 도구(예: Playwright)가 없으면 스킬이 스스로 대체 경로를 택합니다.
- 일부 산출물은 CDN 폰트·라이브러리를 불러오므로 오프라인에서는 모양이 다를 수 있습니다.
- Fable 5.2는 기본 매트릭스에서 뺐습니다 (돌린 계정에서 추가 사용 크레딧이 필요). 크레딧이 있다면 `--models fable`로 돌릴 수 있습니다.
