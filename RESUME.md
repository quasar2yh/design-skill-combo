# 벤치마크 이어서 진행하기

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
npm run bench -- --preset standard,prototype,features --dry-run   # 남은 실행 0개가 보여야 합니다
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI, 스크린샷용 Chrome 또는 Edge입니다. 갤러리만 열려면 `npm run serve`를 실행하고 브라우저에서 `http://127.0.0.1:4173/`을 엽니다.

사용 한도에 걸리면 실행이 멈추고, 해당 결과의 `meta.json`에 `status: "limit"`과 한도가 풀리는 시각이 남습니다. 한도가 풀린 뒤 같은 명령을 다시 실행하면 성공한 결과는 건너뜁니다. 세션이 끝나 중간에 멈춘 실행은 `meta.json` 없이 빈 폴더만 남습니다. 그 폴더를 지우고 다시 실행합니다.

**다음 단계: 반복 실행.** 조건마다 1회씩만 돌렸으므로, 결론을 내리려면 차이가 커 보인 조합부터 반복합니다. Opus `max`와 taste-skill 웹사이트 실행은 한 번에 1시간 안팎이 걸리니 5시간 한도가 막 풀린 시점에 단독으로 돌립니다.

```sh
npm run bench -- --prompt diagram --variants baseline,diagram-design --repeat 3
```

실행이 끝나면 다음을 차례로 실행합니다.

```sh
npm run shots          # 스크린샷 + 요구 항목 검사
npm run site           # 갤러리 데이터와 RESULTS.md 표 갱신
npm run compare        # README 비교 이미지 갱신
npm run serve
```

반복 실행은 아직 하지 않았습니다.

## 완료 기준

1. `--dry-run`에 남은 실행이 0개로 표시되는지 확인합니다.
2. 갤러리에서 새 결과의 HTML, 스크린샷, 요구 항목, 지표를 확인합니다. taste-skill 웹사이트 실행이면 `npm run shots` 전에 `scripts/prune-kit.mjs`로 키트를 정리합니다.
3. 메모를 갱신합니다.
   - `notes/<프롬프트>.md`에 직접 확인한 관찰을 적습니다.
   - RESULTS.md의 관찰을 고칩니다.
   - README(네 언어)의 결과 요약에서 실행 횟수를 고칩니다.
4. 사용 한도로 멈춘 실행은 품질 평가에서 뺍니다. 갤러리에 올리기 전에 `work/` 같은 git 밖 폴더로 옮깁니다. `npm run site`는 `docs/results/` 안의 모든 결과를 갤러리에 넣습니다.

## 새 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고 이어서 진행해줘. 모든 조합을 한 번씩 끝낸 상태라, 차이가 커 보인 조합부터 `--repeat`로 반복해줘. 스크린샷·요구 항목 검사·갤러리·비교 이미지를 갱신하고, 결과를 직접 확인해서 `notes/`, RESULTS.md의 관찰, README(네 언어)의 결과 요약을 고쳐줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 RESUME.md에 기록하고 GitHub에 push 해줘.
