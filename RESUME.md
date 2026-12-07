# 벤치마크 이어서 진행하기

## 2026-12-07 체크포인트

- 실행한 프롬프트 4개의 조합이 모두 성공했습니다 (32회).
  - 기본 매트릭스 `--preset standard` 18회: 와이어프레임 8 · 다이어그램 10
  - 프로토타입 `--preset prototype` 4회
  - 기능별 후보 중 `--preset mermaid-redraw` 5회, `--preset data-chart` 5회
- 실행 도중 Claude Code의 5시간 사용 한도에 여러 번 걸렸습니다. 한도로 멈춘 실행은 한도가 풀린 뒤 다시 돌려 모두 성공했고, 한도 실행 결과는 품질 평가에 쓰지 않았습니다.
- 성공한 결과는 모두 스크린샷과 [요구 항목 검사](checks/)를 마쳤습니다. 프로토타입은 날짜 계산·예약 불가일·입력 검증을 브라우저에서 직접 눌러 확인했고, Mermaid 다시 그리기는 [정답](fixtures/README.md)과 그림을 대조했고, 데이터 차트는 숫자를 다시 계산했습니다. 관찰은 [notes/](notes/)와 [README](README.md#현재까지-관찰-조건별-1회-실행-기준)에 있습니다.
- `auto`가 고른 스킬: 와이어프레임·프로토타입·데이터 차트는 `plannotator-effective-html:html`, 다이어그램은 `diagram-design:diagram-design`, Mermaid 다시 그리기는 `diagram-design:import-mermaid`입니다.
- 아직 실행하지 않은 것: 기능별 후보 중 `landing`, `explainer`, `repo-diagram` (14회), 그리고 편차를 보는 반복 실행(`--repeat`)입니다.

## 현재 상태부터 재개

기존 로컬 저장소에서 `git pull --ff-only`를 실행합니다. 다른 머신에서는 `git clone https://github.com/quasar2yh/design-skill-combo.git`으로 시작합니다.

```sh
npm ci
npm run bench -- --preset standard,prototype,features --dry-run
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI, 스크린샷용 Chrome 또는 Edge입니다. 갤러리만 열려면 `npm run serve`를 실행하고 브라우저에서 `http://localhost:4173/`을 엽니다.

남은 조합(기능별 후보 3개)은 다음 명령으로 실행합니다. 성공한 결과는 건너뜁니다. 사용 한도에 걸리면 실행이 멈추고 해당 결과의 `meta.json`에 `status: "limit"`과 한도가 풀리는 시각이 남습니다. 한도가 풀린 뒤 같은 명령을 다시 실행합니다.

```sh
npm run setup
npm run bench -- --preset features
npm run shots          # 스크린샷 + 요구 항목 검사
npm run site           # 갤러리 데이터와 README 표 갱신
npm run serve
```

한 프롬프트만 먼저 보려면 `--preset landing`처럼 이름을 하나만 줍니다. 결과 편차를 보려면 `npm run bench -- --prompt diagram --variants baseline,diagram-design --repeat 3`처럼 반복합니다.

## 완료 기준

1. `--dry-run`에 남은 실행이 0개로 표시되는지 확인합니다.
2. 갤러리에서 스킬·모델·effort 축별로 HTML, 스크린샷, 요구 항목, 자동 스킬 호출과 지표를 확인합니다. 탭이나 단계가 있는 결과는 실시간 비교 화면에서 봅니다. 프로토타입은 날짜를 바꿨을 때 금액이 다시 계산되는지, 12월 10–12일이 막혀 있는지, 날짜 없이 다음으로 넘어가지 못하는지를 직접 눌러 봅니다.
3. [notes/](notes/)의 프롬프트별 메모와 README의 관찰을 갱신합니다. 새 프롬프트를 돌렸다면 `notes/<프롬프트>.md`를 새로 쓰고, 정답이 있는 프롬프트는 [fixtures/README.md](fixtures/README.md)와 대조합니다. 반복 실행을 했다면 그 결과도 함께 적습니다.
4. 사용 한도로 멈춘 실행은 품질 평가에서 뺍니다.

## 새 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고 디자인 스킬 벤치마크를 이어서 진행해줘. `features` 프리셋의 미완료 조합만 실행하고, 스크린샷·요구 항목 검사·갤러리·결과 요약을 갱신해줘. 완료된 결과를 보고 `notes/`의 프롬프트별 메모와 README의 관찰을 고쳐줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 기록하고 GitHub에 push 해줘.
