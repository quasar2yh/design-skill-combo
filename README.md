# Design Skill Combo

**같은 프롬프트를 Claude Code에 스킬·모델·effort만 바꿔 실행하고, 결과물을 나란히 비교합니다.**

[결과 갤러리 열기](https://quasar2yh.github.io/design-skill-combo/) — 갤러리 · 나란히 비교 · 지표 표 · 블라인드 평가

> English summary: a small harness that runs one prompt through Claude Code in isolated workspaces with different design/diagram skills, models and effort levels, captures the HTML deliverables, screenshots, cost and timing, and publishes a comparison gallery (with blind A/B voting) on GitHub Pages.

이전 실행을 이어가려면 `git pull --ff-only` 후 [이어서 진행하기](RESUME.md)를 참고하세요. 현재 체크포인트와 미완료 조합 확인 명령, 새 Codex 세션에 붙여넣을 프롬프트가 있습니다.

<!-- RESULTS:START -->
### 실행 결과 요약

실행 18회 · 성공 7회 · Claude Code 2.1.334. 각 행에서 해당 실행의 메타데이터를 볼 수 있습니다. 비용은 토큰을 API 단가로 환산한 참고값입니다.

#### diagram — 가상의 음식 배달 플랫폼 "한끼배달"에서 주문 한 건이 처리되는 전체 시스템 아키텍처를 하나의 복잡한 다이어그램으로 그려줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|
| [baseline](docs/results/diagram/diagram__baseline__opus__low/meta.json) | Opus 5.5 | low | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [baseline](docs/results/diagram/diagram__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 18.0분 | $3.35 | 13 | 109.8k | 1 |
| [baseline](docs/results/diagram/diagram__baseline__opus__xhigh/meta.json) | Opus 5.5 | xhigh | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [baseline](docs/results/diagram/diagram__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [baseline](docs/results/diagram/diagram__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [auto](docs/results/diagram/diagram__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `diagram-design:diagram-design` | 15.1분 | $3.31 | 18 | 88.8k | 1 |
| [effective-html-diagram](docs/results/diagram/diagram__effective-html-diagram__opus__high/meta.json) | Opus 5.5 | high | 사용 한도 | `/plannotator-effective-html:html-diagram` | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [archify](docs/results/diagram/diagram__archify__opus__high/meta.json) | Opus 5.5 | high | 사용 한도 | `/archify:archify` | 22.0분 | $3.38 | 42 | 76.8k | 1 |
| [diagram-design](docs/results/diagram/diagram__diagram-design__opus__high/meta.json) | Opus 5.5 | high | 사용 한도 | `/diagram-design:diagram-design` | 18.9분 | $3.99 | 18 | 110.0k | 1 |
| [visual-explainer](docs/results/diagram/diagram__visual-explainer__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/visual-explainer:visual-explainer` | 16.6분 | $2.91 | 14 | 89.2k | 1 |

#### wireframe — 가상의 서비스 "모음(Moeum)"의 모바일 웹 와이어프레임 시안 3개를 만들어줘.

| 변형 | 모델 | effort | 상태 | 사용 스킬 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |
|---|---|---|---|---|---:|---:|---:|---:|---:|
| [baseline](docs/results/wireframe/wireframe__baseline__opus__low/meta.json) | Opus 5.5 | low | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [baseline](docs/results/wireframe/wireframe__baseline__opus__high/meta.json) | Opus 5.5 | high | 성공 | – | 12.5분 | $2.39 | 22 | 65.3k | 1 |
| [baseline](docs/results/wireframe/wireframe__baseline__opus__xhigh/meta.json) | Opus 5.5 | xhigh | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [baseline](docs/results/wireframe/wireframe__baseline__sonnet__high/meta.json) | Sonnet 5.5 | high | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [baseline](docs/results/wireframe/wireframe__baseline__haiku__high/meta.json) | Haiku 5.5 | high | 사용 한도 | – | 0.0분 | $0.00 | 1 | 0.0k | 0 |
| [auto](docs/results/wireframe/wireframe__auto__opus__high/meta.json) | Opus 5.5 | high | 성공 | ↳ `plannotator-effective-html:html` | 11.0분 | $2.33 | 30 | 61.7k | 1 |
| [effective-html-wireframe](docs/results/wireframe/wireframe__effective-html-wireframe__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/plannotator-effective-html:html-wireframe` | 11.4분 | $2.41 | 25 | 70.3k | 1 |
| [taste-skill](docs/results/wireframe/wireframe__taste-skill__opus__high/meta.json) | Opus 5.5 | high | 성공 | `/taste-skill:taste-skill` | 13.3분 | $2.46 | 18 | 71.2k | 1 |

<!-- RESULTS:END -->

## 비교 대상

### 스킬 5종 (커밋 고정)

| 스킬 | 저장소 @ 커밋 | 성격 | 이 벤치의 변형 이름 |
|---|---|---|---|
| effective-html | [plannotator/effective-html @ `5ce160a`](https://github.com/plannotator/effective-html/tree/5ce160a3e76dc1c0f9301f8a1903704ec607636a) | 단일 HTML 산출물용 스킬 묶음. `html` 라우터 + `html-wireframe` · `html-prototype` · `html-diagram` 등 전문 스킬 | `effective-html-wireframe`, `effective-html-prototype`, `effective-html-diagram` |
| archify | [tt-a1i/archify @ `3dccf81`](https://github.com/tt-a1i/archify/tree/3dccf81688933b5a019b2487c806ccf2c54e840b) | JSON 중간표현 → 검증된 인터랙티브 다이어그램 HTML (10종 다이어그램, 렌더러·브라우저 검사 내장) | `archify` |
| diagram-design | [cathrynlavery/diagram-design @ `8a6398c`](https://github.com/cathrynlavery/diagram-design/tree/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6) | 에디토리얼 스타일 HTML/SVG 다이어그램 (아키텍처·시퀀스·ERD 등 수십 종) | `diagram-design` |
| visual-explainer | [nicobailon/visual-explainer @ `916b212`](https://github.com/nicobailon/visual-explainer/tree/916b21212eac7ed002d00ef5dd12695099775521) | 그림 중심 설명 페이지 (흐름도·스테퍼·비교 등), 자체 렌더 킷 | `visual-explainer` |
| taste-skill | [Leonxlnx/taste-skill @ `952435f`](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0) | "AI 티 안 나는" 고품질 웹사이트 프론트엔드, 브라우저 검사 게이트 | `taste-skill` |

### 변형(variant)

| 변형 | 로드되는 스킬 | 호출 방식 | 답하는 질문 |
|---|---|---|---|
| `baseline` | 없음 (Claude Code 내장 스킬까지 끔) | 프롬프트 그대로 | 모델만으로는 얼마나 하나? |
| `auto` | 플러그인 5개 모두 | 프롬프트 그대로 → 모델이 스킬을 고름 | 다 설치해 두면 모델은 무엇을 고르고, 결과는? |
| `<스킬 이름>` | 해당 플러그인 하나 | `/플러그인:스킬 <프롬프트>`로 강제 호출 | 그 스킬을 쓰면 결과가 어떻게 달라지나? |

### 프롬프트 2종

- [`prompts/wireframe.md`](prompts/wireframe.md) — 가상의 동네 물건 대여 서비스 "모음"의 모바일 와이어프레임 **시안 3개** (화면 4개씩, 시안 간 비교 포함)
- [`prompts/diagram.md`](prompts/diagram.md) — 가상의 음식 배달 플랫폼 "한끼배달"의 주문 처리 **복잡한 아키텍처 다이어그램** (클라이언트 3, 서비스 7, Kafka 토픽 5, 저장소, 실패 경로, 경계, 범례)

### 기본 매트릭스 (`--preset standard`, 18회 실행)

| 축 | 고정 | 바뀌는 것 |
|---|---|---|
| 스킬 비교 | Opus 5.5 · effort `high` | wireframe: baseline · auto · effective-html-wireframe · taste-skill / diagram: baseline · auto · archify · diagram-design · visual-explainer · effective-html-diagram |
| 모델 비교 | baseline · effort `high` | Opus 5.5 · Sonnet 5.5 · Haiku 5.5 |
| effort 비교 | baseline · Opus 5.5 | `low` · `high` · `xhigh` |

## 공정성을 위해 한 일

- **실행 환경 분리**. 매 실행은 저장소 밖의 빈 임시 폴더에서 `claude -p`로 돌립니다. `--setting-sources project`로 실행자 개인의 스킬·플러그인·훅·CLAUDE.md를 빼고, `--strict-mcp-config`로 MCP 서버를 끄고, `disableBundledSkills`로 Claude Code 내장 스킬까지 끕니다. 그 다음 변형이 지정한 플러그인만 `--plugin-dir`로 넣습니다. 각 결과의 `transcript.jsonl` 첫 줄(init)에서 실제로 로드된 스킬 목록을 확인할 수 있습니다.
- **같은 지시문**: 모든 실행에 같은 짧은 하네스 지시문을 붙입니다 — 질문하지 말고 끝까지 할 것, 결과 파일은 작업 폴더에 저장할 것, 브라우저 창을 열거나 업로드하지 말 것. ([`bench.config.json`](bench.config.json)의 `run.appendSystemPrompt`)
- **같은 권한**: `acceptEdits` + 허용 도구 목록(Bash, 파일 도구, Skill, Task, WebSearch 등). claude.ai 아티팩트 게시 같은 외부 게시 도구는 막습니다.
- **스킬 버전 고정**: 스킬 저장소는 커밋 SHA로 고정해 `.cache/`에 받아 씁니다.
- **익명화**: 공개 전에 트랜스크립트와 산출물의 로컬 경로·사용자명을 `~`, `<work>`로 바꾸고, 서명·머신 정보는 지웁니다.

### 측정 지표

실행마다 `docs/results/<프롬프트>/<실행 ID>/meta.json`에 기록됩니다.

- 소요 시간 (`duration_ms`), API 시간, 벽시계 시간
- 비용 `total_cost_usd` — 토큰 사용량을 API 단가로 환산한 값. 구독 요금제로 돌렸다면 실제 청구액이 아닌 참고값입니다.
- 턴 수, 입력·출력·캐시 토큰, 도구 호출 횟수, 서브에이전트 수
- 모델이 실제로 호출한 스킬 (`auto` 변형에서 특히 중요)
- 생성된 파일 전체, 대표 HTML, 브라우저 스크린샷 (1440px, 첫 화면 + 전체 페이지)

## 직접 돌려보기

### 준비물

- Node.js 20 이상, git
- [Claude Code](https://docs.claude.com/en/docs/claude-code) CLI, 로그인된 상태 (`claude` 명령. PATH에 없으면 `CLAUDE_BIN`에 경로 지정. VS Code 확장에 들어 있는 바이너리도 자동으로 찾습니다)
- 스크린샷용 Chrome 또는 Edge

```bash
git clone https://github.com/quasar2yh/design-skill-combo.git
cd design-skill-combo
npm ci
npm run setup          # 스킬 5종을 고정 커밋으로 받아 .cache/plugins/ 에 플러그인으로 구성
```

### 실행

```bash
# 기본 매트릭스 18회 (Opus 위주라 시간과 사용량이 꽤 듭니다)
npm run bench -- --preset standard

# 원하는 조합만
npm run bench -- --prompt diagram --variants baseline,archify,diagram-design --models opus,sonnet --efforts high

# 내 프롬프트로 (prompts/<id>.md 로 저장된 뒤 실행)
npm run bench -- --id landing --text "가상의 커피 구독 서비스 랜딩 페이지를 HTML로 만들어줘" --variants baseline,auto,taste-skill

# 같은 조건을 3번 반복해 편차 보기
npm run bench -- --prompt wireframe --variants baseline --repeat 3

# 무엇이 돌지 미리 보기
npm run bench -- --preset standard --dry-run

npm run shots          # 결과 HTML 스크린샷
npm run site           # docs/results/index.json 생성
npm run serve          # http://localhost:4173 에서 갤러리 보기
```

| 옵션 | 기본값 | 설명 |
|---|---|---|
| `--preset` | – | `bench.config.json`의 `presets` 이름. 쉼표로 여러 개 |
| `--prompt` | 모든 프롬프트 | `prompts/`의 파일 이름(확장자 제외) |
| `--variants` | `baseline` | `bench.config.json`의 `variants` 키 |
| `--models` | `opus` | `opus`, `sonnet`, `haiku`, `fable` |
| `--efforts` | `high` | `low`, `medium`, `high`, `xhigh`, `max` |
| `--repeat` | 1 | 같은 조건 반복 횟수 |
| `--concurrency` | 3 | 동시 실행 수 |
| `--timeout` | 40 | 실행당 제한 시간(분) |
| `--budget` | 25 | 실행당 비용 상한(USD, `--max-budget-usd`) |
| `--force` | – | 이미 성공한 결과도 다시 실행 |

이미 성공한 실행은 건너뛰므로, 중간에 멈춰도 같은 명령을 다시 실행하면 이어서 돕니다.

### 스킬 추가하기

`bench.config.json`의 `skills`에 저장소와 커밋을, `variants`에 변형을 추가하고 `npm run setup`을 실행하세요.

```jsonc
"skills": {
  "my-skill": { "repo": "https://github.com/me/my-skill", "commit": "<sha>", "pluginDir": ".", "pluginName": "my-skill", "license": "MIT" }
},
"variants": {
  "my-skill": { "label": "my-skill", "plugins": ["my-skill"], "invoke": "my-skill:my-skill" }
}
```

저장소에 `.claude-plugin/plugin.json`이 없고 `SKILL.md` 폴더만 있다면 `pluginDir` 대신 `"wrap": { "name": "my-skill", "version": "1.0.0", "skills": ["path/to/skill-folder"] }`를 쓰면 매니페스트를 만들어 줍니다 (archify가 이 방식).

## 결과 폴더 구조

```
docs/
  index.html                         갤러리 (GitHub Pages)
  results/index.json                 모든 실행 요약 (npm run site)
  results/<prompt>/<run-id>/
    meta.json                        지표, 로드/호출된 스킬, 파일 목록
    command.txt                      실제로 실행한 claude 명령
    response.md                      모델의 마지막 응답
    transcript.jsonl                 전체 스트림 (익명화)
    output/…                         모델이 만든 파일 그대로 (.archify 같은 점 폴더는 dot-archify로 이름만 바꿈)
    shots/<n>.jpg, <n>.full.jpg      스크린샷
```

## 한계

- **실행 1회씩**입니다. LLM 출력은 매번 달라서 한 번의 결과로 우열을 단정하기 어렵습니다. 결론을 내리려면 `--repeat`로 반복하세요.
- "좋은 결과"는 사람이 판단할 몫이라 자동 점수는 매기지 않습니다. 갤러리의 **블라인드 평가**로 이름을 가리고 비교한 뒤, 투표를 GitHub 이슈로 공유할 수 있습니다.
- 스킬은 사용자가 `claude plugin install`로 설치했을 때와 같은 상태로 씁니다 (추가 `npm install` 없음). 스킬이 선택적으로 쓰는 도구(예: Playwright)가 없으면 스킬이 스스로 대체 경로를 택합니다.
- 일부 산출물은 CDN 폰트·라이브러리를 불러오므로 오프라인에서는 모양이 다를 수 있습니다.
- Fable 5.2는 기본 매트릭스에서 뺐습니다 (돌린 계정에서 추가 사용 크레딧이 필요). 크레딧이 있다면 `--models fable`로 돌릴 수 있습니다.

## 라이선스

하네스 코드는 MIT입니다. 비교 대상 스킬은 각 저작자의 것이며 각자의 라이선스를 따릅니다 (실행 시 내려받으며 이 저장소에는 포함하지 않습니다). `docs/results/`의 산출물은 위 스킬과 Claude가 가상의 프롬프트로 생성한 결과물입니다.
