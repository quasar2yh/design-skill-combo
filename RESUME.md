# 벤치마크 이어서 진행하기

## 2026-12-03 체크포인트

- 서로 다른 모바일 와이어프레임 시안 3개와 주문 처리 아키텍처 다이어그램을 요청하는 [프롬프트 2개](prompts/)를 준비했습니다. [벤치마크 설정](bench.config.json)에 스킬 5개의 커밋과 모델·effort별 조합이 고정되어 있습니다.
- 기본 매트릭스 18개 중 7개가 성공했습니다. 와이어프레임은 `baseline`, `auto`, `effective-html-wireframe`, `taste-skill`이 성공했고, 다이어그램은 `baseline`, `auto`, `visual-explainer`가 성공했습니다. 모두 Opus `high`입니다.
- 나머지 11개는 Claude Code의 5시간 사용 한도에 걸렸습니다. `diagram`의 `archify`, `diagram-design`은 도중에 만든 HTML까지 남아 있습니다. CLI가 사용 한도 응답과 함께 종료 코드 `1`을 반환했으므로 두 조합 모두 재시도 대상입니다. 모델·effort 비교의 추가 조합 8개와 `effective-html-diagram`도 남아 있습니다.
- `auto`에서 실제로 기록된 자동 호출은 와이어프레임의 `plannotator-effective-html:html`과 다이어그램의 `diagram-design:diagram-design`입니다. 각 조건의 첫 실행이므로 추천은 재실행과 결과 평가 뒤에 정리합니다. [실행별 기록](docs/results/)

## 현재 상태부터 재개

기존 로컬 저장소에서 `git pull --ff-only`를 실행합니다. 다른 머신에서는 `git clone https://github.com/quasar2yh/design-skill-combo.git`으로 시작합니다.

```sh
npm ci
npm run bench -- --preset standard --dry-run
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI입니다. 갤러리만 열려면 `npm run serve`를 실행하고 브라우저에서 `http://localhost:4173/`을 엽니다.

Claude 사용량이 갱신된 뒤 다음 명령을 실행합니다. 기본 매트릭스에 기록된 성공 결과는 건너뛰고, 실패·미실행 조합만 실행합니다. 재시도는 해당 조합의 결과 폴더를 갱신하며 이전 산출물은 Git 체크포인트에서 찾을 수 있습니다.

```sh
npm run setup
npm run bench -- --preset standard --concurrency 1
npm run shots
npm run site
npm run serve
```

`npm run bench`가 오류로 끝나면 실패한 실행의 `response.md`와 `meta.json`을 확인합니다. 사용 한도에 걸린 경우 사용량이 갱신된 뒤 같은 명령을 실행합니다. 한 조합만 먼저 확인하려면 `npm run bench -- --prompt diagram --variants effective-html-diagram --models opus --efforts high`를 실행합니다.

## 완료 기준

1. `--dry-run`에 기본 매트릭스의 남은 실행이 0개로 표시되는지 확인합니다.
2. 갤러리에서 스킬·모델·effort 축별로 HTML, 스크린샷, 자동 스킬 호출과 지표를 확인합니다. 와이어프레임은 세 시안의 차이와 화면 간 일관성을, 다이어그램은 시스템 관계·실패 경로를 읽기 쉬운지와 프롬프트 요구사항을 충족하는지 비교합니다.
3. [README](README.md)에 프롬프트별 추천 스킬과 관찰 근거를 정리합니다. 반복 실행을 했다면 그 결과도 함께 표시합니다. 갱신한 산출물과 인수인계 내용을 커밋합니다.

## 새 Codex 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고 디자인 스킬 벤치마크를 이어서 진행해줘. 기본 매트릭스의 미완료 조합만 실행하고, 갤러리와 결과 요약을 갱신해줘. 완료된 결과를 바탕으로 두 프롬프트에 어떤 스킬이 적합한지 판단 근거를 남겨줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 기록하고 GitHub에 push 해줘.
