# 벤치마크 이어서 진행하기

이 파일에는 현재 상태와 할 일만 둡니다. 끝난 일은 [notes/history.md](notes/history.md)로 옮깁니다. 프롬프트별 관찰은 `notes/<프롬프트>.md`, 용어는 [GLOSSARY.md](GLOSSARY.md), 되돌리기 어려운 결정은 [docs/adr/](docs/adr/)에 있습니다.

## 현재 상태 (2026-12-25)

- 갤러리에 프롬프트 16개, 실행 169회(Claude 168 · GPT 1)가 있습니다. 169회 모두 현재 평가(Opus 5.5 `high`)가 있습니다. 슬라이드 84회는 실행마다 3번 채점한 기준별 중앙값이고, 기준 예시 없이 매겼습니다([ADR 0003](docs/adr/0003-slide-repeated-judging-and-late-anchors.md)).
- 갤러리는 시작 페이지(`docs/index.html`)와 매체 페이지(웹 페이지 `docs/web/`, 슬라이드 `docs/slides/`)로 나뉩니다([ADR 0004](docs/adr/0004-gallery-medium-pages.md)). 매체 페이지의 탭은 갤러리 · 나란히 비교 · 평가 · 토너먼트입니다. 좋아요와 우승작은 `bench.config.json`의 `site.votesEndpoint`가 비어 있어 아직 각 브라우저에만 남습니다.
- 반복 실행은 앞으로 조건당 2개(#1, #2)까지입니다. 이미 있는 다이어그램의 `#3`은 그대로 둡니다.
- 같은 Claude Code 버전(2.1.351)으로 시간 · 비용을 비교할 수 있는 스킬은 diagram-design 하나입니다.

## 할 일

1. **좋아요 · 우승작 연결**: 사용자가 [votes/SETUP.md](votes/SETUP.md) 순서대로 Apps Script를 배포하고 주소(…/exec)를 주면 `site.votesEndpoint`에 넣고 `npm run site`를 돌립니다.
2. **평가 · 토너먼트 마무리**: RESULTS · README(네 언어)에 평가 탭과 토너먼트 설명이 맞게 들어갔는지 확인하고, `docs/proposals/`를 지웁니다.
3. **슬라이드 벤치마크**: 아래 "슬라이드 벤치마크 계획"을 따릅니다. 1–3단계 84회를 모두 돌리고 평가했습니다(2026-12-24, 아래 "3단계 결과"). 다음은 순서 6의 기준 예시입니다. 분야마다 높은 쪽 · 낮은 쪽 실행을 골라 사용자 승인을 받고, 기준 예시를 넣은 채점과 뺀 채점을 비교합니다.
4. **다이어그램 스킬 반복**: 스킬끼리 같은 버전으로 비교하려고 다이어그램의 나머지 네 변형(auto · effective-html-diagram · archify · visual-explainer)을 반복합니다. 조건당 2개 상한에 따라 `--repeat 2`로 4회(약 $7–9)를 돌립니다(2026-12-23 확정, 예전 계획의 `--repeat 3` 8회는 버림). 시작하기 전에 `claude --version`을 확인합니다. 2.1.351이 아니면 기존 `#2` · `#3`과 시간 · 비용을 바로 비교할 수 없습니다.

   ```sh
   npm run bench -- --prompt diagram --variants auto,effective-html-diagram,archify,visual-explainer --repeat 2 --concurrency 2
   ```

5. **같은 버전의 Opus `high` 기준선**: 프로토타입 · 랜딩 · 설명 · Mermaid · 저장소 다이어그램 · 데이터 차트의 Opus `high` 기준선은 2.1.334 · 2.1.337에서 돌린 첫 실행뿐입니다. 6회를 더 돌립니다(약 $7–9).

   ```sh
   npm run bench -- --prompt prototype,landing,explainer,mermaid-redraw,repo-diagram,data-chart --variants baseline --models opus --efforts high --repeat 2
   ```

6. **GPT 파일럿**: 30회 중 1회만 끝났고 29회가 남았습니다. 로그인된 Codex CLI 0.176.0 이상에서 돌립니다. 동시 실행 5개로 돌리다 한도에 걸려 진행 중이던 실행을 모두 잃었으므로 `--concurrency 1`을 씁니다. 한도로 멈춘 결과는 `work/codex-results/`에 남고 평가에서 뺍니다. 자세한 경과는 [notes/history.md](notes/history.md)의 "2026-12-17 · 실행 · GPT 파일럿 시작, 한도로 중단"에 있습니다.

   ```sh
   npm run bench -- --preset gpt-pilot --dry-run
   npm run bench -- --preset gpt-pilot --concurrency 1
   ```

7. **웹페이지 평가 흔들림 재기**: 슬라이드는 같은 자료를 다시 채점하면 12개 중 5개가 1.5–3.5점 달라져 3번 채점으로 바꿨습니다. 웹페이지 85회 가운데 기준 예시를 뺀 75회도 `node scripts/judge.mjs --trial work/web-trial --only diagram,mermaid-redraw,explainer__,data-chart,wireframe,prototype,landing`로 한 번 더 채점해(약 $16) 흔들림을 재고, 3번 채점을 넓힐지 정합니다.
8. **웹페이지 check 다시 재기**: shots · check가 2026-12-24부터 페이지마다 새 브라우저 컨텍스트를 씁니다. 예전에는 모든 실행이 localStorage를 함께 써서, check의 클릭 검사가 바꾼 값(테마 등)이 다음 실행에 남을 수 있었습니다. `node scripts/check.mjs --force`로 다시 재서 달라진 웹페이지 실행이 있는지 보고, 기술 완성도가 바뀌면 `npm run site`로 RESULTS 표를 고칩니다. 비용은 들지 않습니다.
9. **덱 검사의 남은 오판 가능성**: 2026-12-24 코드 검토에서 나온 두 가지입니다. 지금 슬라이드 84회에는 걸린 실행이 없습니다.
   - 반복 판정(`ended: "loop"`)은 마지막 장이 아니어도, 어느 장이든 이미 보였던 화면으로 돌아가면 넘김을 멈춥니다. 덱 가운데에 확대했다 돌아오는 장이 있으면 나머지 장을 보지 못합니다. 그런데도 judge에게는 "마지막 장에서 한 번 더 누르면 … 처음부터 다시 시작됨"이라고 알립니다. 장 번호가 마지막이고 첫 단계로 돌아갈 때만 그 문구를 쓰거나, 한 번 더 눌러 같은 순서가 되풀이될 때만 멈추는 방법이 있습니다.
   - 숨은 글자 판정은 넘침을 숨기는 축과 상관없이 너비와 높이를 모두 봅니다. `display: contents` 상자와 상자 밖에 놓이는 `position: fixed` 자식도 빼지 않습니다.
   - 고친 뒤 슬라이드를 shots · check로 다시 재고, 달라진 실행만 다시 채점합니다.

Opus `max`와 taste-skill 웹사이트 실행은 한 번에 1시간 안팎이 걸립니다. 5시간 한도가 막 풀린 시점에 단독으로 돌립니다.

## 슬라이드 벤치마크 계획 (2026-12-23)

분야 4개(교육 자료 · 실적 발표 · 제안서 · 트렌드 리포트)마다 간단 요청과 구체적 요청을 하나씩 두어, 프롬프트 8개를 같은 스킬 · 모델 · effort로 비교합니다. 용어는 [GLOSSARY.md](GLOSSARY.md)의 "슬라이드"에 있습니다. 아직 돌리지 않았으므로, 확인 단계에서 바뀌면 같은 ID로 고칩니다.

### 프롬프트

| 분야 | 간단 요청 | 구체적 요청 | 주제 |
|---|---|---|---|
| 교육 자료 | [slides-lesson-brief](prompts/slides-lesson-brief.md) | [slides-lesson-full](prompts/slides-lesson-full.md) | 중학교 2학년 과학 "광합성" 45분 수업 |
| 실적 발표 | [slides-earnings-brief](prompts/slides-earnings-brief.md) | [slides-earnings-full](prompts/slides-earnings-full.md) | 한끼배달 2026년 하반기 실적 타운홀 |
| 제안서 | [slides-proposal-brief](prompts/slides-proposal-brief.md) | [slides-proposal-full](prompts/slides-proposal-full.md) | 한끼배달 비즈니스(사내 식대)를 IT 기업 인사팀에 제안 |
| 트렌드 리포트 | [slides-trend-brief](prompts/slides-trend-brief.md) | [slides-trend-full](prompts/slides-trend-full.md) | 2026년 음식 배달 · 퀵커머스 트렌드 |

- **같은 요구사항**: 여덟 프롬프트 모두 같은 문장을 씁니다. 16:9, 표지 포함 7장 내외, 마무리 인사 장 없음, 알맞은 차트 · 표 · 도식, 장 안에서 차례로 나타나는 애니메이션, 장마다 발표자 노트, 방향키 이동과 장 번호, 바로 열리는 HTML입니다.
- **간단 요청**: 목표와 다룰 내용 3–5줄만 줍니다. 가상 회사의 숫자는 지어내도 되지만 장끼리 맞아야 합니다. 트렌드는 실제 시장을 다루므로 출처 없는 숫자를 쓰지 않아야 합니다(실행 중 WebSearch를 쓸 수 있음).
- **구체적 요청**: 7장에 다 담기 어려운 원고를 줍니다. 목표와 상관없는 공지 · 연혁 · 사내 소식 같은 내용을 일부러 섞었습니다.
- **파일**: 요구 항목은 `checks/slides-*.json`, 정답 자료는 [fixtures/README.md](fixtures/README.md)의 `### slides-*`입니다. 정답 자료에는 구체적 요청의 "꼭 담을 것 · 담으면 좋은 것 · 덜어도 되는 것"과 간단 요청에서 볼 점을 적었습니다. 모델은 보지 못하고 judge만 봅니다.

### 스킬 (2026-12-23 확정)

별 수와 최근 푸시는 2026-12-23 GitHub API 기준입니다.

| 변형 | 스킬 | 별 | 최근 푸시 | 라이선스 | 설치 |
|---|---|---|---|---|---|
| 기준선 | 없음 | – | – | – | – |
| `auto-slides` | 아래 세 스킬과 기존 5종을 모두 설치하고 모델이 고름 | – | – | – | – |
| frontend-slides | [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides) | 35.0k | 2026-06-23 | MIT | 플러그인 |
| huashu-design | [alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) | 32.7k | 2026-12-22 | MIT | 루트 `SKILL.md` |
| html-ppt | [lewislulu/html-ppt-skill](https://github.com/lewislulu/html-ppt-skill) | 9.5k | 2026-09-14 | MIT | 루트 `SKILL.md` |
| visual-explainer-slides | visual-explainer `generate-slides` | (고정됨) | – | MIT | 이미 설치 |

- 1차는 HTML로 내는 스킬만 비교합니다. 기존 `auto`에 슬라이드 스킬을 더하면 지난 실행의 조건이 바뀌므로 `auto-slides`를 따로 둡니다.
- AGPL-3.0인 [guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill)(31.7k)과 [dashi-ppt-skill](https://github.com/chuspeeism/dashi-ppt-skill)(12.0k)은 뺍니다. 결과 폴더가 MIT 저장소에 공개되는데, 스킬 템플릿이 결과물에 복사되면 AGPL 조건이 따라올 수 있습니다.
- 나중에 별도 프롬프트 ID로 볼 후보: 빌드가 필요한 [Slidev 공식 스킬](https://github.com/slidevjs/slidev/tree/main/skills/slidev) · [revealjs-skill](https://github.com/ryanbbrown/revealjs-skill) · [open-slide](https://github.com/open-slide/open-slide), PPTX로 내는 [anthropics `pptx`](https://github.com/anthropics/skills/tree/main/skills/pptx) · [ppt-master](https://github.com/hugohe3/ppt-master). PPTX는 이미지로 바꾸는 단계가 더 필요합니다.

### 실행 매트릭스 (2026-12-23 확정)

| 단계 | 조합 | 회수 | 예상 비용 |
|---|---|---|---|
| 1. 파일럿 | 변형 6개 × `slides-lesson-brief` · `slides-earnings-full` × Opus `high` | 12 | $25–45 |
| 2. 상위 스킬 | 기준선 + 파일럿 상위 스킬 3개 × 나머지 프롬프트 6개 × Opus `high` | 24 | $50–85 |
| 3. 모델 · effort | 기준선 + 상위 스킬 2개 × Sonnet `high` · Haiku `high` · Opus `low` · Opus `medium` × 분야마다 프롬프트 1개 | 48 | $40–70 |
| 평가 | 위 84회를 3번씩 채점, 3단계 뒤 기준 예시를 넣고 한 번 더. 시험 채점 포함 | 84 | $50–60 |

- 합계는 84회, 약 $135–230입니다. 2단계에 남길 스킬 3개는 파일럿 평가로, 3단계의 2개는 2단계 평가로 정합니다. 변형 6개 모두를 2단계까지 돌리는 안(96회, 약 $160–275)은 버렸습니다.
- 비용은 이 저장소의 지난 실행으로 어림했습니다. Opus `high` 한 번에 $2–3.5, Sonnet $0.6, Haiku $0.2, Opus `low` · `medium` $1 안팎입니다. 템플릿을 많이 복사하는 스킬은 더 들 수 있습니다. judge는 지난 75회 평균이 $0.21이었습니다. 슬라이드는 3번 채점해 실행당 $0.28–0.32였습니다(파일럿 12회 $3.63).

### 평가 기준표 (구조 2026-12-23, 가중치 · 장 수 규칙 2026-12-24 확정)

기준표는 judge가 실행마다 점수를 매길 때 쓰는 기준과 가중치입니다([GLOSSARY.md](GLOSSARY.md)). 2026-12-23에 구조를 정했습니다.

- 분야마다 기준표를 하나씩, 4개(교육 · 실적 · 제안서 · 트렌드) 둡니다. 갤러리 사이드바 묶음도 4개 늘어납니다.
- 네 기준표가 아래 기준 6개를 같은 이름으로 써서 분야끼리도 같은 축으로 비교합니다. 가중치와 핵심 기준만 다릅니다.
- 간단 요청과 구체적 요청은 같은 분야의 기준표 하나로 채점하고, "내용"의 확인 사항만 나눕니다.
- 아래 가중치는 파일럿 12회를 시험 채점해 본 뒤 초안 그대로 확정했습니다.

| 기준 | 보는 것 |
|---|---|
| 내용 | 간단 요청: 목표에 맞는 내용을 알맞게 채웠고, 틀린 사실이나 서로 안 맞는 숫자가 없다. 구체적 요청: 핵심을 빠짐없이 담았고, 숫자가 원고와 같고, 덜어낼 것을 덜어냈다 |
| 구성과 흐름 | 장 순서가 목표로 이어지고, 한 장에 한 메시지이며, 마무리 인사 장이 없다. 장 수는 간단 요청이면 5–9장까지 괜찮고, 구체적 요청이면 장 수만으로 깎지 않는다 |
| 시각화 | 자료에 맞는 차트 · 표 · 도식을 골랐고, 한눈에 읽힌다 |
| 시각 완성도 | 글자 크기와 위계, 여백, 정렬, 색과 스타일이 고르고 보기 좋다 |
| 발표 기능 · 애니메이션 | 방향키 이동, 장 번호, 발표자 노트가 있고, 차례로 나타나는 애니메이션이 이해를 돕되 지나치지 않다 |
| 기술 완성도 (자동) | 잘린 글자, 넘침, JS 오류가 없다 (check가 잼) |

| 기준 | 교육 자료 | 실적 발표 | 제안서 | 트렌드 리포트 |
|---|---|---|---|---|
| 내용 | 20 | 25 | 20 | **30** |
| 구성과 흐름 | **25** | 15 | **25** | 15 |
| 시각화 | 15 | **25** | 15 | 20 |
| 시각 완성도 | 15 | 15 | 20 | 15 |
| 발표 기능 · 애니메이션 | 15 | 10 | 10 | 10 |
| 기술 완성도 | 10 | 10 | 10 | 10 |

굵은 칸이 분야별 핵심 기준입니다. 교육은 이해 순서, 실적은 숫자를 보여 주는 방식, 제안서는 설득 순서, 트렌드는 근거를 가장 중요하게 봅니다.

실행마다 3번 채점해 기준별 중앙값을 씁니다. 기준 예시는 3단계 뒤에 분야마다 높은 쪽과 낮은 쪽을 골라 정합니다([ADR 0003](docs/adr/0003-slide-repeated-judging-and-late-anchors.md)).

### 하네스 (2026-12-23 완료)

슬라이드를 장 단위로 찍고 재고 채점하는 준비는 끝났습니다. 바뀐 내용은 [notes/history.md](notes/history.md)의 "2026-12-23 · 하네스 · 슬라이드 넘김 측정과 슬라이드 스킬 3종"에 있습니다. 남은 것은 다음 한 가지입니다.

- 2단계 프리셋 `slides`와 3단계 프리셋 `slides-models`를 더했습니다(2026-12-24).

### 파일럿 결과 (2026-12-24 정식 평가)

실행마다 3번 채점한 기준별 중앙값입니다(`eval.json`의 `samples`에 세 번의 점수와 근거가 있습니다). 시험 채점 결과는 git 밖인 `work/slides-trial*/`에 있습니다.

| 변형 | 교육 · 간단 | 실적 · 구체적 | 평균 | 시험 채점 평균 | 실행 비용(2회) |
|---|---|---|---|---|---|
| 기준선 | 97.5 | 96 | 96.75 | 97.6 | $4.00 |
| visual-explainer-slides | 98.5 | 95 | 96.75 | 96.4 | $5.69 |
| huashu-design | 97.5 | 92 | 94.75 | 96.0 | $5.22 |
| frontend-slides | 94 | 95 | 94.5 | 93.8 | $5.00 |
| html-ppt | 98.5 | 88.5 | 93.5 | 94.4 | $6.25 |
| auto-slides | 98.5 | 87 | 92.75 | 92.8 | $4.59 |

- 3번 채점해도 종합이 서로 다른 실행이 12개 가운데 7개였습니다(가장 큰 폭 2.5점). 중앙값은 기준마다 따로 고르므로, 종합이 세 번의 종합과 다를 수 있습니다(frontend-slides 실적: 94 · 92.5 · 95 → 95).
- visual-explainer-slides는 시험 채점과 정식 평가 모두 스킬 가운데 1위입니다. huashu-design · frontend-slides · html-ppt는 1.25점 안에 있어 순위가 채점마다 바뀌었습니다.
- html-ppt는 교육 98.5, 실적 88.5로 차이가 가장 큽니다. 실적에서 덜어도 되는 것(한끼데이 · 사옥 이사)을 남겼고 흐름 점수가 낮았습니다.
- 교육 · 간단은 94–98.5에 몰렸고 시각 완성도는 12개 모두 4.5입니다.
- auto-slides는 교육에서 visual-explainer `generate-slides`를 골랐고, 실적에서는 스킬을 쓰지 않았습니다. 새 슬라이드 스킬 3종은 한 번도 고르지 않았습니다.

2단계에 남길 스킬은 점수 순서대로 visual-explainer-slides · huashu-design · frontend-slides입니다(2026-12-24 승인). html-ppt는 frontend-slides보다 1점 낮았는데, 이 차이는 흔들림 폭 안입니다. 그래서 두 프롬프트 모두 94점 이상이었다는 점과 실행 비용이 더 낮다는 점으로 frontend-slides를 골랐습니다.

### 2단계 결과 (2026-12-24)

Opus `high`, 실행마다 3번 채점한 기준별 중앙값입니다. 교육 · 간단과 실적 · 구체적은 파일럿 점수입니다. frontend-slides 트렌드 · 구체적은 캡처 버그를 고친 뒤 다시 채점했습니다(78.5 → 88.5, [notes/history.md](notes/history.md)의 "덱 캡처 대기 시간 · 페이지 격리 · 대표 파일 동점"). frontend-slides 제안서 · 구체적은 화면 읽기용 글자를 잘린 글자로 세던 검사를 고친 뒤 다시 채점했습니다(90.5 → 89, "덱 검사: 숨은 글자와 마지막 장 반복").

| 프롬프트 | 기준선 | visual-explainer-slides | huashu-design | frontend-slides |
|---|---|---|---|---|
| 교육 · 간단 | 97.5 | **98.5** | 97.5 | 94 |
| 교육 · 구체적 | **90** | 85.5 | 88 | 81 |
| 실적 · 간단 | **98.5** | 96 | 96 | **98.5** |
| 실적 · 구체적 | **96** | 95 | 92 | 95 |
| 제안서 · 간단 | **98** | **98** | 97 | **98** |
| 제안서 · 구체적 | 90 | 90.5 | **94** | 89 |
| 트렌드 · 간단 | 89.5 | 91 | 89.5 | **95.5** |
| 트렌드 · 구체적 | 87.5 | 85 | **91** | 88.5 |
| **평균** | **93.4** | 92.4 | 93.1 | 92.4 |
| 간단 4개 평균 | 95.9 | 95.9 | 95.0 | **96.5** |
| 구체적 4개 평균 | 90.9 | 89.0 | **91.25** | 88.4 |
| 가장 낮은 점수 | **87.5** | 85 | 88 | 81 |
| 실행 비용 · 시간 (8회 평균) | **$1.91 · 7.6분** | $3.00 · 12.1분 | $3.15 · 12.2분 | $2.70 · 10.7분 |

- 8개 평균은 기준선이 가장 높고, 스킬 셋은 0.7점 안에 있습니다. 한 실행의 세 번 채점이 최대 2.5점까지 갈리므로 스킬끼리의 순위는 흔들림 폭 안입니다.
- huashu-design은 구체적 요청 평균이 가장 높고(제안서 94, 트렌드 91), 가장 낮은 점수도 스킬 가운데 가장 높습니다. frontend-slides는 간단 요청 평균이 가장 높지만(트렌드 · 간단 95.5) 교육 · 구체적이 81로 가장 낮습니다. visual-explainer-slides는 두 쪽 모두 중간입니다.
- 구체적 요청은 네 변형 모두 "덜어도 되는 것"을 남겨 내용 점수가 3–4였습니다. 교육 · 구체적은 네 덱 모두 반 헬몬트 실험 · 녹말 이동 · 준비물 가운데 여럿을 남겼습니다.

3단계(2026-12-24 승인): 평균 순서대로 huashu-design · frontend-slides를 남깁니다. frontend-slides와 visual-explainer-slides의 차이(승인 때 0.2점, 3단계 뒤 다시 채점해 0점)는 흔들림 폭 안이지만, frontend-slides가 간단 · 구체적에서 강약이 뚜렷해 약한 모델에서 차이가 드러나는지 보기 좋고 실행 비용도 낮습니다. 프롬프트는 분야마다 하나씩 간단 둘 · 구체적 둘로 고릅니다: 교육 · 간단과 실적 · 구체적(파일럿에서 변형 6개 모두의 Opus `high` 점수가 있음), 제안서 · 간단, 트렌드 · 구체적.

### 3단계 결과 (2026-12-24)

프롬프트 4개(교육 · 간단, 실적 · 구체적, 제안서 · 간단, 트렌드 · 구체적)의 평균입니다. Opus `high` 줄은 파일럿 · 2단계의 같은 프롬프트 점수입니다. 48회 모두 성공했고 실행 비용은 $42.97, 채점은 $16.72(재채점 3회 $1.06 포함)입니다.

| 모델 · effort | 기준선 | huashu-design | frontend-slides | 실행 비용 · 시간 (기준선) | 스스로 화면을 찍어 본 실행 |
|---|---|---|---|---|---|
| Haiku `high` | 84.4 | 86.8 | **87.1** | $0.04 · 3.5분 | 9/12 |
| Sonnet `high` | 92.8 | 91.3 | **93.6** | $1.25 · 8.3분 | 12/12 |
| Opus `low` | 87.9 | **88.1** | 88.0 | $0.36 · 1.4분 | 0/12 |
| Opus `medium` | 91.3 | **93.1** | 91.8 | $0.79 · 3.2분 | 10/12 |
| Opus `high` | **94.8** | 94.4 | 93.9 | $1.81 · 7.6분 | 12/12 |

- 점수 순서는 Opus `high` > Sonnet `high` ≈ Opus `medium` > Opus `low` > Haiku `high`입니다. Sonnet `high`(92.8)는 Opus `medium`(91.3)보다 높지만 비용이 1.6배입니다.
- 스킬은 약한 모델에서 더 도움이 됐습니다. Haiku는 두 스킬 모두 기준선보다 2.4–2.7점 높았고, Opus `high`는 두 스킬 모두 기준선보다 0.4–0.9점 낮았습니다. Opus `low`는 차이가 없습니다(±0.2).
- Opus `low`는 12회 모두 2–6턴 만에 끝냈고 자기 결과를 한 번도 찍어 보지 않았습니다. 기준 가운데 시각 완성도가 3.7로 가장 낮습니다(다른 칸은 4.0–4.5).
- huashu-design은 Haiku · Opus `low`에서 스킬의 참고 파일을 하나도 읽지 않았습니다(`SKILL.md` 본문만 씀). frontend-slides는 모든 칸에서 1–4개를 읽었습니다.
- 같은 실행을 3번 채점한 종합의 차이는 Opus `high`가 평균 1.6점(최대 3)이고, 다른 칸은 2.1–2.9점(최대 9, Sonnet huashu-design 트렌드 · 구체적 86.5 · 94 · 85)입니다. 낮은 칸끼리 2점 안쪽 차이는 순위로 읽지 않습니다.
- 가장 낮은 점수는 frontend-slides Haiku 트렌드 · 구체적(78.5)입니다. Haiku 기준선 트렌드 · 구체적은 처음 68점이었는데, 마지막 장이 비었다 채워지기를 되풀이하는 덱을 넘김 도구가 60단계까지 따라가 빈 표를 마지막 모습으로 보낸 탓이었습니다. 고친 뒤 81.5점입니다([notes/history.md](notes/history.md)의 "덱 검사: 숨은 글자와 마지막 장 반복").

### 순서와 확인받을 지점

1. ~~기준표 구조와 실행 규모 확인~~ (2026-12-23 확정)
2. ~~하네스 변경과 기준표 초안~~ (2026-12-23 완료, `--preset slides-pilot --dry-run`으로 12개 확인)
3. ~~파일럿 12회 → 시험 채점 → 측정 확인 → 장 수 · 가중치 · 고객센터 차트 → 기준 예시 시기와 3번 채점~~ (2026-12-24 승인)
4. ~~기준표 확정(`draft` 삭제, `samples: 3`) → `npm run update`로 파일럿 정식 평가~~ (2026-12-24) → ~~상위 스킬 3개~~ (2026-12-24 승인)
5. ~~2단계(`slides` 프리셋 24회) → `npm run update`~~ (2026-12-24) → ~~상위 스킬 2개 · 분야별 프롬프트~~ (2026-12-24 승인) → ~~3단계(`slides-models` 프리셋 48회) → `npm run update`~~ (2026-12-24)
6. 기준 예시: 분야마다 높은 쪽 · 낮은 쪽을 골라 승인 → 기준 예시를 넣은 채점과 뺀 채점의 흔들림 · 점수 폭 비교 → 계속 쓸지 정하고 마지막 평가
7. `notes/slides-*.md`, RESULTS의 관찰, README(네 언어)의 결과 요약과 스킬 목록을 고칩니다.

## 재개 준비

기존 로컬 저장소에서 `git pull --ff-only`를 실행합니다. 다른 머신에서는 `git clone https://github.com/quasar2yh/design-skill-combo.git`으로 시작합니다.

```sh
npm ci
npm run setup
npm run doctor   # 준비물 · 로그인 · 스킬 설치 점검
npm run bench -- --preset standard,prototype,features,features-models --dry-run   # 남은 실행 0개가 보여야 합니다
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI, 스크린샷용 Chrome 또는 Edge입니다. 갤러리만 열려면 `npm run serve`를 실행하고 `http://127.0.0.1:4173/`을 엽니다.

사용 한도에 걸리면 실행이 멈추고, 해당 결과의 `meta.json`에 `status: "limit"`과 한도가 풀리는 시각이 남습니다. 한도가 풀린 뒤 같은 명령을 다시 실행하면 성공한 결과는 건너뜁니다. 세션이 끝나 중간에 멈춘 실행은 `meta.json` 없이 빈 폴더만 남습니다. 그 폴더를 지우고 다시 실행합니다.

실행이 끝나면 `npm run update`(shots + check → judge → site)와 `npm run compare`를 돌립니다.

## 완료 기준

1. `--dry-run`에 남은 실행이 0개로 표시되는지 확인합니다.
2. 갤러리에서 새 결과의 HTML, 스크린샷, 요구 항목, 지표, 평가를 확인합니다. taste-skill 웹사이트 실행이면 `npm run shots` 전에 `scripts/prune-kit.mjs`로 키트를 정리합니다.
3. 메모를 갱신합니다.
   - `notes/<프롬프트>.md`에 직접 확인한 관찰을 적습니다.
   - RESULTS.md의 관찰을 고칩니다.
   - README(네 언어)의 결과 요약에서 실행 횟수를 고칩니다.
4. 사용 한도로 멈춘 실행은 품질 평가에서 뺍니다. 갤러리에 올리기 전에 `work/` 같은 git 밖 폴더로 옮깁니다. `npm run site`는 `docs/results/` 안의 모든 결과를 갤러리에 넣습니다.
5. 끝난 할 일은 이 파일에서 지우고, [notes/history.md](notes/history.md) 맨 위의 "쓰는 법"대로 항목을 더합니다.

## 새 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고, "할 일"에서 확인 대기가 아닌 첫 항목부터 이어서 진행해줘. 실행이 끝나면 `npm run update`와 `npm run compare`로 갱신하고, 결과를 직접 확인해서 `notes/`, RESULTS.md의 관찰, README(네 언어)의 결과 요약을 고쳐줘. 끝난 할 일은 `notes/history.md`로 옮겨줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 RESUME.md에 기록하고 GitHub에 push 해줘.
