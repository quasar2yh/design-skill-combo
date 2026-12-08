# 벤치마크 이어서 진행하기

## 2026-12-08 체크포인트

- 프롬프트 8개, 성공 41회가 갤러리에 올라가 있습니다.
  - 기본 매트릭스 `--preset standard` 18회: 와이어프레임 8 · 다이어그램 10
  - 프로토타입 `--preset prototype` 4회
  - 기능별 후보 `--preset features` 19회: `mermaid-redraw` 5 · `data-chart` 5 · `explainer` 5 · `landing` 2 · `repo-diagram` 2
- 남은 조합은 5개입니다.
  - `repo-diagram`: archify · diagram-design · visual-explainer (3회). archify는 시작하자마자 사용 한도에 걸렸고, 나머지 둘은 시작하지 못했습니다.
  - `landing`: taste-skill · `auto` (2회). `auto`도 taste-skill을 고릅니다. 두 번 시도했지만 둘 다 끝나지 못했습니다.
    1. 처음에는 40분 제한에 걸렸습니다.
    2. `--timeout 80`으로 다시 돌렸을 때는 61–63분에 5시간 사용 한도에 걸렸습니다 (API 단가 환산 각 $10–11).
    두 번 다 마지막 품질 관문(finish gate) 직전이었습니다. taste-skill은 사진을 내려받아 고르고 다섯 가지 화면 폭에서 레이아웃·일관성·속도 검사를 반복해서 랜딩 한 장에 한 시간이 넘게 걸립니다.
- 한도로 멈춘 3개 실행의 결과 폴더는 로컬 `work/limit-runs/`로 옮겨 두었습니다 (git에서 빠짐, 품질 평가에서 제외). 다시 실행하면 새로 만들어지므로 지워도 됩니다.
- 성공한 결과는 모두 스크린샷과 [요구 항목 검사](checks/)를 마쳤습니다. 이번에 확인한 것은 다음과 같습니다. 관찰은 [notes/](notes/)와 [RESULTS.md](RESULTS.md#현재까지-관찰-조건별-1회-실행-기준)에 있습니다.
  - explainer: 다섯 페이지의 점수를 모두 다시 계산했고, 단계 재생기를 직접 눌러 봤습니다.
  - landing: 모바일(390px)도 따로 찍어 확인했습니다.
  - repo-diagram: [정답](fixtures/README.md)과 상자·화살표를 대조했습니다.
- `auto`가 고른 스킬은 다음과 같습니다.
  - 와이어프레임·프로토타입·데이터 차트: `plannotator-effective-html:html`
  - 다이어그램: `diagram-design:diagram-design`
  - Mermaid 다시 그리기: `diagram-design:import-mermaid`
  - 설명 페이지: `archify:archify` (안내 문서만 읽고 HTML은 직접 씀)
  - 랜딩: `taste-skill:taste-skill`
  - 저장소 다이어그램: 스킬을 부르지 않음
- 이번에 바뀐 하네스는 다음과 같습니다.
  - [checks/](checks/)에 `landing`·`explainer`·`repo-diagram` 검사를 추가했습니다.
  - `run.mjs`가 taste-skill의 크롬 프로필·후보 사진 폴더(실행당 약 200MB)를 결과에 복사하지 않습니다.
  - `shots.mjs`가 `scroll-behavior: smooth` 페이지도 끝까지 스크롤한 뒤 전체 캡처를 찍습니다.

## 현재 상태부터 재개

기존 로컬 저장소에서 `git pull --ff-only`를 실행합니다. 다른 머신에서는 `git clone https://github.com/quasar2yh/design-skill-combo.git`으로 시작합니다.

```sh
npm ci
npm run setup
npm run bench -- --preset standard,prototype,features --dry-run   # 남은 실행 5개가 보여야 합니다
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI, 스크린샷용 Chrome 또는 Edge입니다. 갤러리만 열려면 `npm run serve`를 실행하고 브라우저에서 `http://localhost:4173/`을 엽니다.

사용 한도에 걸리면 실행이 멈추고, 해당 결과의 `meta.json`에 `status: "limit"`과 한도가 풀리는 시각이 남습니다. 한도가 풀린 뒤 같은 명령을 다시 실행하면 성공한 결과는 건너뜁니다. 남은 조합은 두 단계로 나눠 돌립니다.

**1단계 — 저장소 다이어그램 3개** (실행당 15분 안팎, 언제 돌려도 됩니다)

```sh
npm run bench -- --preset repo-diagram
```

**2단계 — taste-skill 랜딩 2개** (실행당 1시간 이상)

다른 실행과 함께 돌리면 사용 한도를 나눠 써서 끝나기 전에 멈춥니다. 5시간 한도가 막 풀린 시점에 이 둘만 돌리고, 제한 시간을 넉넉히 줍니다.

```sh
npm run bench -- --preset landing --timeout 120
```

이번에도 끝나지 않으면 더 반복하지 말고, "taste-skill 랜딩은 한 번의 사용 한도 구간 안에 끝나지 않음"으로 기록합니다. 멈춘 시점의 결과를 평가에 쓸지는 사용자와 정합니다.

실행이 끝나면 다음을 차례로 실행합니다.

```sh
npm run shots          # 스크린샷 + 요구 항목 검사
npm run site           # 갤러리 데이터와 RESULTS.md 표 갱신
npm run compare        # README 비교 이미지 갱신
npm run serve
```

결과 편차를 보려면 `npm run bench -- --prompt diagram --variants baseline,diagram-design --repeat 3`처럼 반복합니다. 반복 실행은 아직 하지 않았습니다.

## 완료 기준

1. `--dry-run`에 남은 실행이 0개로 표시되는지 확인합니다.
2. 갤러리에서 새 결과의 HTML, 스크린샷, 요구 항목, 자동 스킬 호출과 지표를 확인합니다. 결과별로 직접 볼 것은 다음과 같습니다.
   - repo-diagram: 그림을 [정답](fixtures/README.md)과 대조하고, 코드에 없는 요소를 그리지 않았는지 봅니다. 요구 항목의 `no-invented`가 일부만 잡습니다.
   - landing: 1440px 갤러리 스크린샷 외에 모바일 390px 화면도 확인합니다.
3. 메모를 갱신합니다.
   - [notes/landing.md](notes/landing.md)와 [notes/repo-diagram.md](notes/repo-diagram.md)의 "N개 중 M개 완료" 문구를 고칩니다.
   - RESULTS.md의 관찰과 "아직 끝나지 않은 조합" 문장, README의 결과 요약(실행 횟수, 진행 중 표시)을 고칩니다.
   - 랜딩과 저장소 다이어그램이 다 끝나면 README 비교 이미지 목록에 `docs/compare/landing.jpg`, `docs/compare/repo-diagram.jpg`를 더합니다.
4. 사용 한도로 멈춘 실행은 품질 평가에서 뺍니다. 갤러리에 올리기 전에 `work/` 같은 git 밖 폴더로 옮깁니다. `npm run site`는 `docs/results/` 안의 모든 결과를 갤러리에 넣습니다.

## 새 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고 디자인 스킬 벤치마크를 이어서 진행해줘. RESUME의 1단계(`repo-diagram` 3개)부터 실행하고, 사용 한도가 막 풀린 시점이면 2단계(taste-skill 랜딩 2개, `--timeout 120`)도 단독으로 돌려줘. 스크린샷·요구 항목 검사·갤러리·비교 이미지를 갱신하고, 결과를 직접 확인해서 `notes/`의 프롬프트별 메모, RESULTS.md의 관찰, README의 결과 요약을 고쳐줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 RESUME.md에 기록하고 GitHub에 push 해줘.
