# Design Skill Combo

**한국어** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

**같은 프롬프트를 Claude Code와 Codex CLI에서 스킬·모델·effort별로 실행하고, 결과물을 나란히 비교하는 벤치마크 도구입니다.**

[결과 갤러리 열기](https://quasar2yh.github.io/design-skill-combo/) · [실행 결과 상세](RESULTS.md)

![다이어그램 프롬프트를 스킬별로 실행한 결과 비교](docs/compare/diagram.jpg)

## 기능

- **조합 실행**: 프롬프트 하나를 변형(스킬) × 모델 × effort 조합으로 한 번에 돌립니다. 프리셋으로 자주 쓰는 조합을 묶어 두고, `--dry-run`으로 무엇이 돌지 미리 봅니다.
- **세 가지 변형**: 스킬 없이 모델만 쓰는 `baseline`, 스킬을 모두 설치해 두고 모델이 고르게 하는 `auto`, 특정 스킬을 `/플러그인:스킬`로 강제 호출하는 스킬 변형을 같은 조건에서 비교합니다.
- **FSS(full skill stack)**: 프롬프트로 결과물을 만든 뒤, 같은 대화에서 스킬 묶음의 하위 스킬을 하나씩 차례로 불러 고칩니다. three.js 스킬 묶음 다섯 개에 단계별 프롬프트가 있고, 갤러리에서 모두 볼 수 있습니다.
- **격리된 실행 환경**: 매 실행은 빈 임시 폴더에서 돌고, 실행자 개인의 스킬·플러그인·MCP·CLAUDE.md는 빠지며 변형이 지정한 플러그인만 들어갑니다. 스킬은 커밋 SHA로 고정합니다.
- **자동 수집**: 실행마다 시간, 비용(API 단가 환산), 턴·토큰, 모델이 실제로 호출한 스킬, 생성 파일, 전체 트랜스크립트를 `meta.json`에 남기고 결과 HTML을 브라우저로 스크린샷합니다.
- **요구 항목 검사**: 프롬프트가 요구한 항목을 정규식으로 적어 두면, 렌더된 화면에서 빠진 항목·잘린 글자·JS 오류를 찾아 줍니다.
- **게임 · 애니메이션 장면 측정**: 하네스가 페이지의 시계를 움직여 모든 결과물을 같은 시각에, 게임은 같은 입력을 넣으며 찍습니다. fps, 빈 화면, 콘솔 오류, 장면의 자동 재생과 반복도 잽니다.
- **자동 평가**: 카테고리별 기준표(설계도 · 설명 · 데이터 · UX/UI · 슬라이드)로 실행마다 기준별 점수와 근거를 매겨 100점 만점 종합 점수를 냅니다. 평가 모델은 어떤 모델과 스킬로 만들었는지 모른 채 스크린샷과 측정값을 봅니다. 게임과 애니메이션 장면은 채점하지 않고, 사람이 토너먼트로 고릅니다.
- **비교 갤러리**: GitHub Pages로 보여 줍니다.
  - 시작 페이지에서 매체(웹 페이지 · 슬라이드 · 게임 · 애니메이션 장면)를 고르고, 모든 페이지 맨 위의 띠로 다른 매체로 바로 옮겨 갑니다
  - 썸네일 갤러리와, 최대 4개를 나란히 띄우는 실시간 비교
  - 평가 탭(웹 페이지 · 슬라이드): 종합 · 최고 결과 · 토큰 효율 · 핵심 기준별 순위와 품질 · 토큰 산점도
  - 토너먼트: 조건을 가린 결과를 한 판씩 골라 우승작을 정합니다. 좋아요와 우승작은 로그인 없이 익명으로 모을 수 있습니다.
- **이어서 실행**: 이미 성공한 실행은 건너뛰고, 사용 한도로 멈춘 실행은 대화와 파일을 남겨 두었다가 같은 명령으로 멈춘 곳부터 이어 갑니다.

## 비교 화면

각 칸은 결과 HTML의 첫 화면(1440px)이고, 위에 시간 · 비용 · 요구 항목 통과 수를 적었습니다. 갤러리에서는 전체 페이지를 열어 직접 눌러 볼 수 있습니다.

**와이어프레임** — 가상의 동네 물건 대여 서비스 "모음"의 모바일 시안 3개

![와이어프레임 비교](docs/compare/wireframe.jpg)

**프로토타입** — "모음"의 대여 요청 흐름을 직접 눌러 보는 모바일 프로토타입

![프로토타입 비교](docs/compare/prototype.jpg)

**랜딩 페이지** — "모음"의 서비스 소개 랜딩 페이지 (데스크톱·모바일)

![랜딩 페이지 비교](docs/compare/landing.jpg)

<details>
<summary><b>코드 구조 · 규칙 설명 · Mermaid · 데이터 차트 · 모델과 effort 비교</b></summary>

![코드 구조 다이어그램 비교](docs/compare/repo-diagram.jpg)

![규칙 설명 페이지 비교](docs/compare/explainer.jpg)

![Mermaid 비교](docs/compare/mermaid-redraw.jpg)

![데이터 차트 비교](docs/compare/data-chart.jpg)

![다이어그램 모델·effort 비교](docs/compare/diagram-models.jpg)

![와이어프레임 모델·effort 비교](docs/compare/wireframe-models.jpg)

![프로토타입 모델·effort 비교](docs/compare/prototype-models.jpg)

![랜딩 페이지 모델·effort 비교](docs/compare/landing-models.jpg)

![코드 구조 다이어그램 모델·effort 비교](docs/compare/repo-diagram-models.jpg)

![규칙 설명 페이지 모델·effort 비교](docs/compare/explainer-models.jpg)

![Mermaid 모델·effort 비교](docs/compare/mermaid-redraw-models.jpg)

![데이터 차트 모델·effort 비교](docs/compare/data-chart-models.jpg)

</details>

## 결과 요약

웹 페이지 프롬프트 8개를 110회 실행한 결과입니다 (Claude 94회 · GPT 16회). 다이어그램 아홉 조건은 2–3회씩, 와이어프레임을 뺀 나머지 여섯 프롬프트의 모델만 쓴 Opus `high`는 2회씩, 그 밖은 1회씩 실행했으니 우열보다는 경향으로 봐 주세요. 표와 프롬프트별 관찰은 [RESULTS.md](RESULTS.md)에 있습니다.

- **자동 평가**(Opus 5.5 `high`)로 110회를 모두 채점했습니다. 스킬이 모델만 쓴 Opus `high`보다 높았던 곳은 와이어프레임 · 데이터 차트 · 저장소 다이어그램이고, 다이어그램 · Mermaid에서는 낮았습니다. 랜딩은 스킬에 따라 갈렸습니다. 같은 조건을 반복해도 점수가 최대 27점 달라져, 1회 실행끼리 몇 점 차이는 우열로 보기 어렵습니다.
- 요구 항목은 거의 모든 실행이 다 채웠고, 숫자를 다시 계산해 본 데이터 차트·설명 페이지도 모두 정확했습니다. 스킬이 바꾼 것은 내용보다 **표현 방식**(배치, 스타일, 흐름 재생기·시안 전환 같은 장치)입니다.
- `auto`는 프롬프트에 맞는 스킬을 스스로 골랐습니다 (다이어그램 → diagram-design, Mermaid → import-mermaid, 설명 페이지 → archify, 랜딩 → taste-skill, 그 외 → effective-html). 저장소 다이어그램에서는 아무 스킬도 부르지 않았습니다.
- 모델만 쓴 Sonnet `high`와 Opus `low`가 Opus `high` 스킬 실행보다 싸고 빠르면서 요구 항목은 거의 다 채웠습니다. 같은 버전으로 반복한 다이어그램에서는 diagram-design이 Sonnet의 2.9배, Opus `low`의 1.9배 비용이 들었습니다.
- 나머지 여섯 프롬프트도 모델만 쓴 Sonnet · Haiku `high`와 Opus `low` · `medium`으로 한 번씩 돌렸습니다. 24회 모두 요구한 동작과 숫자를 지켰고, 프롬프트 평균은 Opus `low` 1.5분 · $0.41부터 `medium` 4.4분 · $1.03까지였습니다 (Haiku $0.08). 같은 버전의 Opus `high`는 8.0분 · $1.89로 `medium`의 1.8배가 들었지만, 평균 평가 점수 차이는 3점 안쪽이었습니다. 차이는 그림 정돈이나 클릭 장치 같은 마무리에서 났습니다.
- 와이어프레임에서 Opus effort를 `low`에서 `max`로 올리면 단계마다 시간과 비용이 대략 두 배씩 늘었지만, 요구 항목과 시안 구성은 거의 같았습니다. 반복한 다이어그램에서는 `low`와 `medium`이 거의 같고(평균 $0.93 · $1.02) `high`에서 두 배가 됐습니다($1.99).
- 웹사이트용 스킬인 taste-skill은 랜딩 한 장에 57–97분 · $8–13이 들었습니다. 다른 변형은 15분 · $3 안팎이었습니다.
- 다이어그램을 반복하니 시간과 비용이 첫 실행과 많이 달랐습니다. Opus `high`의 모델만 쓴 실행과 diagram-design은 시간이 절반 이하, 비용이 53–66%로 줄었지만, `low`는 비용이 19–25%, archify는 87% 늘었습니다. 그 사이 Claude Code 버전도 바뀌었으니 시간과 비용은 같은 버전끼리만 비교하세요.

## 실행 환경

변형끼리 다른 것은 **불러오는 플러그인과 프롬프트 앞의 스킬 호출**뿐이고, 나머지 조건은 모두 같습니다.

| 변형 | 불러오는 플러그인 | 프롬프트 |
|---|---|---|
| `baseline` | 없음 | 원문 그대로 |
| `auto` | 5개 모두 | 원문 그대로. 스킬을 쓸지는 모델이 정합니다 |
| `auto-slides` | 슬라이드 스킬 3개를 더한 8개 모두 | 슬라이드 프롬프트용. 원문 그대로 |
| `threejs-skills` | 그 플러그인 하나 | 원문 그대로. 먼저 부를 진입 스킬이 없어서 모델이 골라 씁니다 |
| 그 밖의 스킬 변형 | 그 스킬의 플러그인 하나 | 앞에 `/플러그인:스킬`을 붙입니다 |

위 표는 기본 방식입니다. FSS 방식(`--modes fss`)은 프롬프트 뒤에 하위 스킬마다 메시지를 하나씩 더 보내고, 단계 프롬프트 방식(`--modes steps`)은 스킬 없이 그 문구만 보냅니다. 두 방식은 구체적 요청(`-full` 프롬프트)에만 쓰고, 갤러리에서도 구체 프롬프트의 하위로 나옵니다.

- **스킬이 설치돼 있어도 baseline에는 들어가지 않습니다.** 실행마다 저장소 밖 빈 임시 폴더에서 `claude -p`를 새 대화로 띄웁니다. 대화는 한도로 멈췄을 때 이어 가는 데만 쓰고, 끝나면 지웁니다.
  - 사용자 폴더(`~/.claude`)의 설정은 `--setting-sources project`로 읽지 않습니다.
  - 작업 폴더가 저장소 밖이라 이 저장소의 `.claude/settings.json`도 읽히지 않습니다.
  - 플러그인은 변형이 지정한 것만 `--plugin-dir`로 넣습니다.
- Claude Code 번들 스킬도 끄고 MCP 서버는 붙이지 않습니다. 그래서 baseline 모델은 스킬 목록을 받지 못하고, 스킬을 스스로 부를 수 없습니다.
- 시스템 프롬프트, 공통 지시, 허용 도구, 시간·비용 상한은 모든 변형이 같습니다. 상한은 프리셋마다 다를 수 있고, effort `max`에는 두지 않습니다. 외부 생성 서비스(Tripo · Gemini · ElevenLabs)의 API 키는 실행에 넘기지 않습니다. baseline은 API로 모델만 부른 것이 아니라 스킬 없는 Claude Code입니다.
- 실행이 시작될 때 Claude Code가 보고한 스킬·플러그인 목록을 `meta.json`에 남겨, 실제로 빠졌는지 확인합니다.

플래그별 설명, Codex CLI의 격리 방식, 확인 명령과 한계는 [HOW-IT-WORKS.md](HOW-IT-WORKS.md)에 있습니다.

## 설치하고 직접 돌려보기

### 1. 준비물

- Node.js 20 이상, git
- [Claude Code](https://code.claude.com/docs/en/setup) CLI. Pro 이상 요금제나 Console 계정이 필요합니다. 설치한 뒤 `claude`를 한 번 실행해 브라우저에서 로그인합니다.

  ```bash
  curl -fsSL https://claude.ai/install.sh | bash   # macOS · Linux · WSL
  irm https://claude.ai/install.ps1 | iex          # Windows PowerShell
  ```

  `claude`가 PATH에 없으면 `CLAUDE_BIN`에 경로를 지정합니다 (VS Code 확장에 들어 있는 바이너리는 자동으로 찾습니다).
- [Codex CLI](https://github.com/openai/codex) 0.176.0 이상. GPT 모델을 돌릴 때만 필요합니다. 설치한 뒤 `codex`를 실행해 "Sign in with ChatGPT"로 로그인합니다. 다른 바이너리를 쓰려면 `CODEX_BIN`에 실행 파일 경로를 지정합니다.

  ```bash
  npm install -g @openai/codex
  ```

- 스크린샷용 Chrome 또는 Edge. 둘 다 없으면 `npx playwright install chromium`을 실행합니다.

### 2. 설치

```bash
git clone https://github.com/quasar2yh/design-skill-combo.git
cd design-skill-combo
npm ci                 # 스크린샷용 Playwright 설치
npm run setup          # 스킬 13종을 고정 커밋으로 받아 이 저장소 안에 설치
npm run doctor         # 준비물 · 로그인 · 스킬 설치를 한 번에 점검
```

`npm run doctor`는 빠진 것이 있으면 고치는 방법을 알려 줍니다. 벤치마크도 시작하기 전에 Claude Code 로그인을 확인합니다.

#### 스킬 설치 범위

`npm run setup`은 사용자 폴더(`~/.claude`, `~/.codex`)가 아니라 이 저장소 안에만 설치합니다. 스킬 버전은 [bench.config.json](bench.config.json)의 `skills`에 커밋으로 고정되어 있습니다.

| 위치 | 용도 | git |
|---|---|---|
| `.cache/plugins/` | 벤치마크 실행. 변형마다 필요한 플러그인만 `--plugin-dir`로 불러옵니다 | 제외 |
| `.claude/settings.json` | 이 저장소에서 연 Claude Code 세션에 플러그인 8개를 프로젝트 범위로 켭니다 | 포함 |
| `.claude/settings.local.json` | 위 플러그인 폴더의 이 컴퓨터 경로 | 제외 |
| `.agents/skills/design-skill-combo/` | 이 저장소에서 연 Codex 세션의 스킬 | 제외 |

- **업데이트**: `bench.config.json`의 커밋을 바꾸고 `npm run setup`을 다시 실행합니다.
- **제거**: `npm run setup -- --remove`는 위에서 git에 포함되지 않는 파일과 등록을 지워, 저장소를 처음 받은 상태로 되돌립니다.
- **벤치마크용만**: `npm run setup -- --bench-only`는 `.cache/plugins/`만 만들고, Claude Code와 Codex 세션에는 등록하지 않습니다.
- 이 저장소의 Claude Code 세션에는 플러그인 8개(스킬 32개)의 설명이 항상 약 2,500토큰 붙습니다.
- 게임 · 애니메이션 장면용 스킬 5종(스킬 140개)은 설명이 너무 길어 세션에 등록하지 않고 `.cache/plugins/`에만 둡니다(`bench.config.json`의 `benchOnly`).
- 벤치마크 실행은 매번 빈 폴더에서 돌기 때문에, 사용자 폴더의 스킬도 이 저장소의 프로젝트 설정도 읽지 않습니다. 같은 이름의 스킬이 사용자 폴더에도 있으면 `npm run doctor`가 알려 줍니다.

### 3. 실행

```bash
# 무엇이 돌지 미리 보기
npm run bench -- --preset standard --dry-run

# 기본 매트릭스 22회 (스킬·모델·effort 비교. Opus 위주라 시간과 사용량이 꽤 듭니다)
npm run bench -- --preset standard

# 원하는 조합만
npm run bench -- --prompt diagram --variants baseline,archify,diagram-design --models opus,sonnet --efforts high

# 내 프롬프트로 (prompts/<id>.md 로 저장된 뒤 실행)
npm run bench -- --id coffee-landing --text "가상의 커피 구독 서비스 랜딩 페이지를 HTML로 만들어줘" --variants baseline,auto,taste-skill

# 같은 조건을 3번 반복해 편차 보기
npm run bench -- --prompt wireframe --variants baseline --repeat 3
```

중간에 멈춰도 같은 명령을 다시 실행하면 성공한 실행은 건너뛰고 이어서 돕니다. 사용 한도로 멈춘 실행은 멈춘 곳부터 이어 가고, 그 밖의 까닭으로 멈춘 실행은 처음부터 다시 합니다.

스킬 묶음의 하위 스킬을 차례로 쓰게 하려면 `--modes fss`를 붙입니다. 메시지가 많아 시간과 비용이 더 듭니다.

```bash
npm run bench -- --prompt game-runner-full --variants threejs-graphics --modes fss --timeout 240 --budget 60
```

GPT 파일럿은 GPT-6.1 Terra, GPT-6.1 Sol, GPT-6.2 Sol, GPT-6.2 Astra, GPT-6.3 Astra에서 `diagram`, `wireframe`, `data-chart`의 기준선과 지정 스킬을 `high`로 비교하는 30회 실행입니다. 전체 프리셋은 기존 프롬프트 8개와 스킬 변형을 포함한 190회 실행입니다.

두 모델의 extra high 비교에는 `gpt-pilot-xhigh`를 씁니다. GPT-6.2 Sol과 GPT-6.3 Astra에서 같은 세 프롬프트의 기준선과 지정 스킬을 비교합니다.

```bash
npm run bench -- --preset gpt-pilot --dry-run
npm run bench -- --preset gpt-pilot --concurrency 1
npm run bench -- --preset gpt-pilot-xhigh --concurrency 1
npm run bench -- --preset skills,prototype,features --models gpt --concurrency 1
```

### 4. 결과 보기

```bash
npm run shots          # 결과 HTML 스크린샷 + 요구 항목 검사
npm run judge          # 기준표로 자동 평가 (평가가 없거나 낡은 실행만, Claude Code로 실행)
npm run public         # 게임 · 애니메이션 장면에서 페이지가 쓰는 파일과 소스 코드만 남기고 나머지는 work/full/로 옮김
npm run site           # 갤러리 데이터(docs/results/index.json)와 RESULTS.md 표 갱신
npm run update         # shots → judge → public → site를 차례로
npm run compare        # README용 비교 이미지(docs/compare/*.jpg) 갱신
npm run serve          # http://localhost:4173 에서 갤러리 보기
```

### 옵션

| 옵션 | 기본값 | 설명 |
|---|---|---|
| `--preset` | – | `bench.config.json`의 `presets` 이름. 쉼표로 여러 개 (`standard`, `prototype`, `features`, `features-models`, `game-pilot`, `scene-pilot`, `games`, `scenes`, `scenes-genres`, `games-max`, `scenes-max`, `fss-pilot`, 프롬프트 이름별 프리셋) |
| `--prompt` | 모든 프롬프트 | `prompts/`의 파일 이름(확장자 제외) |
| `--variants` | `baseline` | `bench.config.json`의 `variants` 키 |
| `--models` | 프리셋 값 또는 `opus` | `bench.config.json`의 모델 ID나 `gpt` 그룹. 지정하면 프리셋의 모델을 덮어씁니다. |
| `--efforts` | `high` | `low`, `medium`, `high`, `xhigh`, `max` |
| `--modes` | `basic` | `basic`, `fss`(하위 스킬을 차례로), `steps`(스킬 없이 같은 문구만). `basic`이 아닌 방식은 `-full` 프롬프트에서만, `fss`는 `prompts/fss/`에 파일이 있는 변형에서만 |
| `--steps-of` | – | `--modes steps`가 문구를 가져올 스킬 묶음 (예: `threejs-graphics`) |
| `--repeat` | 1 | 같은 조건 반복 횟수 |
| `--concurrency` | 3 | 동시 실행 수 |
| `--timeout` | 프리셋 값 또는 40, effort `max`는 없음 | 실행당 제한 시간(분) |
| `--budget` | 프리셋 값 또는 25, effort `max`는 없음 | Claude Code 실행당 비용 상한(USD, `--max-budget-usd`) |
| `--force` | – | 이미 성공한 결과도 다시 실행 |
| `--restart` | – | 사용 한도로 멈춘 실행을 이어 가지 않고 처음부터 |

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

저장소에 `.claude-plugin/plugin.json`이 없고 `SKILL.md` 폴더만 있다면 `pluginDir` 대신 `"wrap": { "name": "my-skill", "version": "1.0.0", "skills": ["path/to/skill-folder"] }`를 쓰면 매니페스트를 만들어 줍니다 (archify가 이 방식). 폴더가 많으면 `"skills/*"`처럼 적습니다. `"benchOnly": true`를 더하면 벤치마크 실행에만 쓰고 세션에는 등록하지 않습니다.

### 요구 항목 추가하기

[`checks/<프롬프트>.json`](checks/)에 항목마다 렌더된 글자에서 찾을 정규식을 적습니다. `all`의 패턴이 모두 맞으면 통과입니다.

```json
{ "requirements": [
  { "id": "clients", "label": "클라이언트 3종", "all": ["고객\\s*앱", "사장님", "라이더\\s*앱"] }
] }
```

입력 파일이 필요한 프롬프트는 [`fixtures/<프롬프트>/`](fixtures/)에 두면 실행 폴더로 복사됩니다.

## 기본으로 들어 있는 스킬

| 스킬 | 저장소 @ 커밋 | 성격 |
|---|---|---|
| effective-html | [plannotator/effective-html @ `5ce160a`](https://github.com/plannotator/effective-html/tree/5ce160a3e76dc1c0f9301f8a1903704ec607636a) | 단일 HTML 산출물용 스킬 묶음 (`html` 라우터 + 와이어프레임·프로토타입·다이어그램 전문 스킬) |
| archify | [tt-a1i/archify @ `3dccf81`](https://github.com/tt-a1i/archify/tree/3dccf81688933b5a019b2487c806ccf2c54e840b) | JSON 중간표현 → 검증된 인터랙티브 다이어그램 HTML |
| diagram-design | [cathrynlavery/diagram-design @ `8a6398c`](https://github.com/cathrynlavery/diagram-design/tree/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6) | 에디토리얼 스타일 HTML/SVG 다이어그램, Mermaid 등 가져오기 |
| visual-explainer | [nicobailon/visual-explainer @ `916b212`](https://github.com/nicobailon/visual-explainer/tree/916b21212eac7ed002d00ef5dd12695099775521) | 그림 중심 설명 페이지 (흐름도·스테퍼·비교) |
| taste-skill | [Leonxlnx/taste-skill @ `952435f`](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0) | "AI 티 안 나는" 웹사이트 프론트엔드, 브라우저 검사 게이트 |
| frontend-slides | [zarazhangrui/frontend-slides @ `9906a34`](https://github.com/zarazhangrui/frontend-slides/tree/9906a34d640d2111f724544cbc50f7f130569ae1) | HTML 슬라이드. 스타일을 그림으로 보고 고르기, PPTX 변환 |
| huashu-design | [alchaincyf/huashu-design @ `6ac2c1c`](https://github.com/alchaincyf/huashu-design/tree/6ac2c1cd578d84efe7064cafaaf8b99e152785d8) | HTML로 만드는 프로토타입 · 슬라이드 · 애니메이션 |
| html-ppt | [lewislulu/html-ppt-skill @ `fd16290`](https://github.com/lewislulu/html-ppt-skill/tree/fd1629067909ff55b36b905476de4e5f26062a1f) | 템플릿 기반 HTML 슬라이드 (여러 테마 · 레이아웃 · 애니메이션) |
| threejs-skills | [CloudAI-X/threejs-skills @ `9dd1234`](https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6) | three.js 기능별 안내 묶음 (스킬 18개) |
| threejs-graphics | [scottstts/Threejs-Awesome-Graphics-Agent-Skills @ `9384ecd`](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills/tree/9384ecd3073733427b21748eb07d10b288142392) | three.js 그래픽 기법 묶음과 라우터 (스킬 28개) |
| threejs-game-skills | [majidmanzarpour/threejs-game-skills @ `def2d5b`](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9) | three.js 게임 제작 묶음과 디렉터 (스킬 10개) |
| awesome-gamedev | [gamedev-skills/awesome-gamedev-agent-skills @ `2edd54a`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be) | 게임 개발 전반의 스킬 묶음 (스킬 83개) |
| threejs-cinematic | [michaelheina/threejs-cinematic-skill-for-agents @ `97cabb3`](https://github.com/michaelheina/threejs-cinematic-skill-for-agents/tree/97cabb3a2703d4793ac7ae94aba950fd8318267a) | three.js 시네마틱 장면 연출 |

## 결과 폴더 구조

```
docs/
  index.html                         갤러리 시작 페이지: 매체 고르기 (GitHub Pages)
  web/, slides/, games/, scenes/     매체별 갤러리 (웹 페이지 · 슬라이드 · 게임 · 애니메이션 장면)
  compare/<prompt>.jpg               README 비교 이미지 (npm run compare)
  share/<run-id>.html                토너먼트 우승작 공유 페이지 (npm run site)
  results/index.json                 모든 실행 요약 (npm run site)
  results/<prompt>/<run-id>/
    meta.json                        지표, 로드/호출된 스킬, 파일 목록
    eval.json                        자동 평가 점수와 근거 (npm run judge)
    command.txt                      실행한 CLI 명령
    response.md                      모델의 마지막 응답
    transcript.jsonl                 전체 스트림 (로컬 경로·사용자명·Claude 계정 이메일 익명화)
    output/…                         모델이 만든 파일 그대로 (게임 · 장면은 페이지가 쓰는 파일과 소스 코드만)
    shots/<n>.jpg, <n>.full.jpg      스크린샷 (첫 화면, 전체 페이지. 게임 · 장면은 대표 화면과 시간별 화면)
```

이전 실험을 이어서 돌리려면 [RESUME.md](RESUME.md)를 참고하세요. 좋아요와 우승작을 여러 사람에게서 모으려면 [votes/SETUP.md](votes/SETUP.md)를 따르세요.

## 라이선스

하네스 코드는 MIT입니다. 비교 대상 스킬은 각 저작자의 것이며 각자의 라이선스를 따릅니다 (실행 시 내려받으며 이 저장소에는 포함하지 않습니다). `docs/results/`의 산출물은 위 스킬과 Claude가 가상의 프롬프트로 생성한 결과물입니다. 그 안에 든 three.js 같은 라이브러리와 외부 에셋은 각자의 라이선스를 따릅니다.
