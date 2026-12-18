# 벤치마크 이어서 진행하기

## GPT 벤치마크

**상태 (2026-12-17): 30회 중 1회 완료, 29회 남음.** Codex 사용 한도에 걸려 멈췄습니다 (한도가 풀리는 시각은 12-17 21:51 KST). GPT 실행은 Codex CLI에 로그인된 환경에서 아래 `gpt-pilot` 명령으로 이어갑니다.

- 끝난 것: `diagram__baseline__gpt-6.1-terra__high` (2.2분 · 10/10). 갤러리에 올렸고, 관찰은 [notes/diagram.md](notes/diagram.md)에 있습니다.
- 한도로 멈춘 5회: 다이어그램 기준선의 `gpt-6.1-sol` · `gpt-6.2-sol` · `gpt-6.2-astra` · `gpt-6.3-astra`, 그리고 `diagram-design`의 `gpt-6.1-terra`입니다. 결과는 로컬 `work/codex-results/`에만 있고 평가에서 뺐습니다. HTML 파일이 남은 것도 있지만 실행이 끝나지 않은 상태입니다.
- 동시 실행 5개로 돌리다가 한도에 걸려 진행 중이던 실행을 모두 잃었습니다. 이어서 돌릴 때는 `--concurrency 1`을 씁니다.

`gpt` 모델 그룹은 GPT-6.1 Terra, GPT-6.1 Sol, GPT-6.2 Sol, GPT-6.2 Astra, GPT-6.3 Astra를 이 순서로 사용합니다. `gpt-pilot`은 `diagram`, `wireframe`, `data-chart`의 기준선과 지정 스킬을 `high`로 비교하는 30회 파일럿입니다. 전체 매트릭스는 프롬프트 8개에서 190회입니다. 실제 실행에는 로그인된 Codex CLI 0.176.0 이상이 필요합니다.

```sh
npm run setup
npm run bench -- --preset gpt-pilot --dry-run
npm run bench -- --preset gpt-pilot --concurrency 1
npm run bench -- --preset skills,prototype,features --models gpt --concurrency 1
```

GPT 실행이 사용 한도로 멈추면 `work/codex-results/`에 `status: "limit"`인 메타데이터가 남습니다. 한도가 풀리면 같은 명령으로 이어서 실행합니다.

2026-12-17에 `.agents/skills/design-skill-combo/`에 고정 스킬 5종을 설치했습니다. 이 저장소에서 스킬 항목 12개를 확인했고, 저장소 밖과 격리된 기준선 폴더에서는 0개였습니다.

권한 설정을 바꾼 뒤 Codex CLI 0.178.0에서 작업 폴더 쓰기를 확인했습니다. 작업 폴더에서 지정한 스킬을 읽을 수 있고, 전역 스킬 파일 읽기는 권한 프로필이 차단합니다. Windows PowerShell 5.1의 파이프에서 한글이 손실된 시도는 `work/codex-results/`에 보관했습니다. 프로젝트 캐시의 PowerShell 7.6.6에서 UTF-8을 검증한 뒤 다시 실행한 결과만 씁니다.

## 2026-12-14 체크포인트

- **모든 조합을 한 번씩 끝냈습니다.** 프롬프트 8개, 성공 50회가 갤러리에 올라가 있습니다 (`--dry-run` 기준 남은 실행 0개).
  - 기본 매트릭스 `--preset standard` 22회: 와이어프레임 10 · 다이어그램 12
  - 프로토타입 `--preset prototype` 4회
  - 기능별 후보 `--preset features` 24회: `mermaid-redraw` 5 · `data-chart` 5 · `explainer` 5 · `landing` 4 · `repo-diagram` 5
- 2026-12-10에 끝낸 것
  - `landing`의 taste-skill(96.5분 · $12.63)과 `auto`(57.3분 · $8.42, taste-skill을 고름)를 `--timeout 120`으로 끝냈습니다. 둘 다 10/10입니다. 1440px과 390px으로 직접 확인한 관찰은 [notes/landing.md](notes/landing.md)에 있습니다.
  - effort 축에 `medium`과 `max`를 더해 `standard`가 18회에서 22회가 됐습니다. 와이어프레임 `medium`(3.7분 · $0.82)과 `max`(39.1분 · $7.68), 다이어그램 `medium`(7.6분 · $1.56)을 끝냈습니다.
  - Fable은 사용자 요청으로 모델 축에서 뺐습니다 (추가 크레딧 필요).
- 2026-12-14에 마지막 조합 `diagram__baseline__opus__max`를 끝냈습니다. 62.1분 · $10.38로 이 프롬프트에서 가장 비쌌고, 10/10입니다. 관찰은 [notes/diagram.md](notes/diagram.md)에 있습니다.
  1. 2026-12-10 첫 시도는 37.6분 · $4.94 동안 4턴에 출력 토큰 24만 개를 쓰고, 파일 없이 5시간 사용 한도에 걸렸습니다. 결과 폴더는 로컬 `work/limit-runs/`에 있습니다.
  2. 두 번째 시도는 세션이 끝나면서 기록 없이 중단됐습니다.
- 한도로 멈춘 실행의 결과 폴더는 로컬 `work/limit-runs/`에 있습니다 (git에서 빠짐, 품질 평가에서 제외). 다시 실행하면 새로 만들어지므로 지워도 됩니다.
- `auto`가 고른 스킬은 다음과 같습니다.
  - 와이어프레임·프로토타입·데이터 차트: `plannotator-effective-html:html`
  - 다이어그램: `diagram-design:diagram-design`
  - Mermaid: `diagram-design:import-mermaid`
  - 설명 페이지: `archify:archify` (안내 문서만 읽고 HTML은 직접 씀)
  - 랜딩: `taste-skill:taste-skill`
  - 저장소 다이어그램: 스킬을 부르지 않음

### 하네스 변경 (2026-12-18)

- **스킬 설치 범위**: `npm run setup`이 벤치마크용 플러그인 폴더(`.cache/plugins/`), 이 저장소의 Claude Code 프로젝트 범위 플러그인, Codex 프로젝트 스킬을 한 번에 설치합니다. `--codex`는 더 필요 없고, `--remove`로 모두 지웁니다. Claude Code 쪽은 `.cache/`를 로컬 마켓플레이스 `design-skill-combo`로 등록합니다. 켤 플러그인 목록은 git에 포함된 `.claude/settings.json`에, 이 컴퓨터의 경로는 git에서 빠진 `.claude/settings.local.json`에 둡니다.
- **점검 명령**: `npm run doctor`가 Node.js, git, Playwright와 브라우저, 두 CLI의 설치와 로그인, 고정 커밋, 프로젝트 등록을 확인합니다. 같은 이름의 스킬이 사용자 폴더에도 있으면 알려 줍니다.
- **로그인 확인**: `run.mjs`가 시작 전에 `claude auth status`로 Claude Code 로그인을 확인합니다.
- **git 소유자**: `.cache/src/`의 체크아웃이 다른 OS 사용자(예: Codex 샌드박스) 소유여도 git이 거부하지 않도록, 그 폴더에만 `safe.directory`를 붙여 실행합니다. 전역 git 설정은 바꾸지 않습니다.

### 하네스 변경 (2026-12-17)

- **Codex 실행기**: `scripts/codex.mjs`가 Codex CLI 실행, 스킬 격리, 로그 정리를 맡습니다. `run.mjs`는 모델 ID가 `gpt-`로 시작하면 Codex로 돌립니다.
- **상태 판정**: 정상으로 끝난 실행은 도중에 한도 경고나 거절이 있었어도 `ok`로 기록합니다.
- **익명화**: Codex 로그처럼 역슬래시가 두 번 이스케이프된 로컬 경로도 바꿉니다.
- **프롬프트 줄바꿈**: Windows에서 체크아웃하면 `prompts/`가 CRLF가 될 수 있어, `loadPrompt`가 LF로 바꿔 모든 실행에 같은 글자를 보냅니다.
- **반복 실행 표시**: `--repeat` 결과는 RESULTS 표와 갤러리에서 `#2`, `#3`으로 보입니다. 비교 이미지는 첫 번째 실행만 씁니다.

### 하네스 변경 (2026-12-14)

- **taste-skill 키트 정리**: taste-skill은 스킬 키트 `assets/`(약 38MB · 1,600여 개)를 결과 폴더에 통째로 복사합니다. `node scripts/prune-kit.mjs <run-id>`는 페이지를 다섯 가지 화면 폭에서 스크롤하며 실제로 불러오는 파일을 추적하고 결과만 보고합니다. `--apply`를 붙이면 쓰지 않는 파일을 `work/kit-copies/<run-id>/`로 옮기고 `meta.json`의 `files`와 `pruned`를 고칩니다. 누락 파일이나 JS 오류가 있으면 옮기지 않습니다. taste-skill 웹사이트 실행 뒤에는 `npm run shots` 전에 이 스크립트를 돌립니다.
- **http로 열기**: `shots.mjs`와 `check.mjs`가 결과를 `file://` 대신 로컬 http(`lib.mjs`의 `serveStatic`)로 엽니다. ES 모듈을 쓰는 페이지는 `file://`에서 스크립트가 돌지 않기 때문입니다. `serve.mjs`도 같은 함수를 씁니다.
- **부산물 HTML 제외**: `AUX_HTML`에 taste-skill의 `.taste-skill/` 폴더와 키트 `assets/*.html`을 더했습니다. 이제 스크린샷과 RESULTS 표의 HTML 개수가 이런 파일을 세지 않습니다.
- **줄바꿈 유지**: `summary.mjs`가 RESULTS.md의 줄바꿈(CRLF)을 유지합니다.

### 갤러리 개선 (2026-12-10 반영)

- 사이드바 작업대 시안(A)을 `docs/index.html`에 반영했습니다. 파일 구조는 다음과 같습니다.
  - `docs/index.html`: 사이드바·필터·비교 트레이 화면
  - `docs/gallery.js`: 데이터·상태·보기
  - `docs/gallery.css`: 공통 스타일
- 분류(`CATEGORIES`)와 메뉴 이름(`PROMPT_NAMES`)은 `gallery.js` 맨 위에 있습니다. 새 프롬프트를 추가하면 여기에 넣습니다 (빠지면 "기타" 분류로 보입니다).

### README 번역

README.md(한국어)를 고치면 [README.en.md](README.en.md) · [README.zh-CN.md](README.zh-CN.md) · [README.ja.md](README.ja.md)도 같이 고칩니다 ([AGENTS.md](AGENTS.md)).

## 현재 상태부터 재개

기존 로컬 저장소에서 `git pull --ff-only`를 실행합니다. 다른 머신에서는 `git clone https://github.com/quasar2yh/design-skill-combo.git`으로 시작합니다.

```sh
npm ci
npm run setup
npm run doctor   # 준비물 · 로그인 · 스킬 설치 점검
npm run bench -- --preset standard,prototype,features,features-models --dry-run   # 남은 실행 0개가 보여야 합니다
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI, 스크린샷용 Chrome 또는 Edge이고, `npm run doctor`로 한 번에 점검합니다. 설치 명령은 README의 "설치하고 직접 돌려보기"에 있습니다. 갤러리만 열려면 `npm run serve`를 실행하고 브라우저에서 `http://127.0.0.1:4173/`을 엽니다.

사용 한도에 걸리면 실행이 멈추고, 해당 결과의 `meta.json`에 `status: "limit"`과 한도가 풀리는 시각이 남습니다. 한도가 풀린 뒤 같은 명령을 다시 실행하면 성공한 결과는 건너뜁니다. 세션이 끝나 중간에 멈춘 실행은 `meta.json` 없이 빈 폴더만 남습니다. 그 폴더를 지우고 다시 실행합니다.

**실행 상태 (2026-12-18):** `diagram`의 다섯 조건을 3회씩 끝냈고, 나머지 여섯 프롬프트의 모델·effort 비교(`--preset features-models`)도 한 번씩 끝냈습니다. 갤러리에는 85회(Claude 84 · GPT 1)가 올라가 있습니다. `#2`와 `#3`은 모두 Claude Code 2.1.351이라 서로 바로 비교할 수 있습니다. 관찰은 [notes/diagram.md](notes/diagram.md)에 있습니다.

- 2026-12-17: Opus `high` "모델만"과 diagram-design, 4회 · $7.45
- 2026-12-18: "모델만"의 Opus `low` · `medium`과 Sonnet `high`, 6회 · $5.09
- 2026-12-18: 프로토타입 · 랜딩 · 설명 페이지 · Mermaid · 저장소 다이어그램 · 데이터 차트를 모델만 쓴 Sonnet · Haiku `high`(12회 · $3.74)와 Opus `low` · `medium`(12회 · $8.61)으로 1회씩. 24회 모두 성공했고, 관찰은 각 `notes/<프롬프트>.md`의 "모델·effort 비교"에 있습니다. 같은 프롬프트의 Opus `high` 기준선은 2.1.334 · 2.1.337에서 돌린 첫 실행뿐입니다. 같은 버전으로 비교하려면 `npm run bench -- --prompt prototype,landing,explainer,mermaid-redraw,repo-diagram,data-chart --variants baseline --models opus --efforts high --repeat 2`로 6회를 더 돌립니다 (첫 실행 비용으로 약 $13, 반복 실행 비율을 적용하면 약 $7–9).

**다음 단계:** 같은 버전으로 비교할 수 있는 스킬은 아직 diagram-design 하나입니다. 스킬끼리 비교하려면 다이어그램의 나머지 네 변형을 2회씩, 모두 8회 반복합니다. 첫 실행 비용으로 계산하면 약 $26이고, Opus `high` 반복 실행이 첫 실행의 53–66%였던 것을 적용하면 약 $14–17입니다. 시작하기 전에 `claude --version`이 2.1.351인지 확인합니다. 버전이 다르면 `#2` · `#3`끼리도 시간·비용을 바로 비교할 수 없습니다. Opus `max`와 taste-skill 웹사이트 실행은 한 번에 1시간 안팎이 걸리니 5시간 한도가 막 풀린 시점에 단독으로 돌립니다.

```sh
npm run bench -- --prompt diagram --variants auto,effective-html-diagram,archify,visual-explainer --repeat 3 --concurrency 2
```

실행이 끝나면 다음을 차례로 실행합니다.

```sh
npm run shots          # 스크린샷 + 요구 항목 검사
npm run site           # 갤러리 데이터와 RESULTS.md 표 갱신
npm run compare        # README 비교 이미지 갱신
npm run serve
```

## 완료 기준

1. `--dry-run`에 남은 실행이 0개로 표시되는지 확인합니다.
2. 갤러리에서 새 결과의 HTML, 스크린샷, 요구 항목, 지표를 확인합니다. taste-skill 웹사이트 실행이면 `npm run shots` 전에 `scripts/prune-kit.mjs`로 키트를 정리합니다.
3. 메모를 갱신합니다.
   - `notes/<프롬프트>.md`에 직접 확인한 관찰을 적습니다.
   - RESULTS.md의 관찰을 고칩니다.
   - README(네 언어)의 결과 요약에서 실행 횟수를 고칩니다.
4. 사용 한도로 멈춘 실행은 품질 평가에서 뺍니다. 갤러리에 올리기 전에 `work/` 같은 git 밖 폴더로 옮깁니다. `npm run site`는 `docs/results/` 안의 모든 결과를 갤러리에 넣습니다.

## 새 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고 이어서 진행해줘. Claude 조합은 모두 한 번씩 끝냈고, 다이어그램 다섯 조건은 3회씩, 나머지 여섯 프롬프트는 모델·effort별로 한 번씩 돌렸어. RESUME.md의 "다음 단계"부터 `--repeat`로 반복해줘. 스크린샷·요구 항목 검사·갤러리·비교 이미지를 갱신하고, 결과를 직접 확인해서 `notes/`, RESULTS.md의 관찰, README(네 언어)의 결과 요약을 고쳐줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 RESUME.md에 기록하고 GitHub에 push 해줘.
