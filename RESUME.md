# 벤치마크 이어서 진행하기

## 2026-12-10 체크포인트

- 프롬프트 8개, 성공 44회가 갤러리에 올라가 있습니다.
  - 기본 매트릭스 `--preset standard` 18회: 와이어프레임 8 · 다이어그램 10
  - 프로토타입 `--preset prototype` 4회
  - 기능별 후보 `--preset features` 22회: `mermaid-redraw` 5 · `data-chart` 5 · `explainer` 5 · `landing` 2 · `repo-diagram` 5
- `repo-diagram` 남은 3개(archify · diagram-design · visual-explainer)를 2026-12-10에 마쳤습니다 (각 12–14분, $2.69–3.35). 다섯 결과를 [정답](fixtures/README.md)과 대조하고 인용한 줄 번호를 고정 사본에서 확인했습니다. 관찰은 [notes/repo-diagram.md](notes/repo-diagram.md)에 있습니다. archify의 요구 항목 8/10은 파일 이름을 상자를 눌러야 열리는 패널에만 적어서 생긴 것입니다.
- 남은 조합은 2개입니다: `landing`의 taste-skill · `auto` (`auto`도 taste-skill을 고릅니다). 두 번 시도했지만 둘 다 끝나지 못했습니다.
  1. 처음에는 40분 제한에 걸렸습니다.
  2. `--timeout 80`으로 다시 돌렸을 때는 61–63분에 5시간 사용 한도에 걸렸습니다 (API 단가 환산 각 $10–11).
  두 번 다 마지막 품질 관문(finish gate) 직전이었습니다. taste-skill은 사진을 내려받아 고르고 다섯 가지 화면 폭에서 레이아웃·일관성·속도 검사를 반복해서 랜딩 한 장에 한 시간이 넘게 걸립니다.
- 한도로 멈춘 실행의 결과 폴더는 로컬 `work/limit-runs/`에 있습니다 (git에서 빠짐, 품질 평가에서 제외). 다시 실행하면 새로 만들어지므로 지워도 됩니다.
- `auto`가 고른 스킬: 와이어프레임·프로토타입·데이터 차트 `plannotator-effective-html:html`, 다이어그램 `diagram-design:diagram-design`, Mermaid `diagram-design:import-mermaid`, 설명 페이지 `archify:archify`(안내 문서만 읽고 HTML은 직접 씀), 랜딩 `taste-skill:taste-skill`, 저장소 다이어그램은 스킬을 부르지 않음.
- 하네스 변경: [checks/](checks/)에 `landing`·`explainer`·`repo-diagram` 검사 추가, `run.mjs`가 taste-skill의 크롬 프로필·후보 사진 폴더를 결과에 복사하지 않음, `shots.mjs`가 `scroll-behavior: smooth` 페이지도 끝까지 스크롤한 뒤 전체 캡처.

### 갤러리 개선 (사용자 선택 대기)

- 사용자가 지적한 문제: 지금 어떤 페이지를 보는지, 어떤 필터가 켜지고 꺼졌는지 알기 어렵고, 비교하려면 스크롤을 여러 번 해야 함. 메뉴를 분류로 묶고("UX/UI 설계: 와이어프레임·프로토타입·랜딩 / 설계도: 아키텍처·코드 구조·Mermaid / 설명·데이터: 규칙 설명·데이터 차트") "다시 그리기", "복잡한" 같은 말을 메뉴에서 빼기.
- 시안 3개를 [docs/proposals/](docs/proposals/index.html)에 만들었습니다. 셋 다 같은 데이터·상태 모듈(`core.js`)과 공통 스타일(`base.css`)을 쓰고 화면 구성만 다릅니다.
  - A 사이드바 작업대 (밝은 본·초록): 분류별 사이드바, 체크 칩 필터와 상태 줄, 아래 비교 트레이
  - B 목록과 큰 미리보기 (밝은 회색·파랑): 위쪽 분류별 버튼 메뉴, 왼쪽 목록 + 오른쪽 실제 페이지, ↑↓ 이동, 필터 팝오버와 "숨김 ×" 칩
  - C 비교 작업대 (어두운 green-black-bone): 2단 탭, 결과를 나란히 띄운 작업대 + 아래 필름스트립(최대 4칸)
- 사용자가 고르면(또는 섞으라고 하면) 그 구성을 `docs/index.html`에 옮기고 `docs/proposals/`를 지웁니다. 분류(`CATEGORIES`)와 짧은 이름(`PROMPT_NAMES`)은 `core.js`에 있습니다.
- taste-skill(`design-taste-frontend`)은 회사 웹사이트용 규칙(히어로, 사진, finish gate)이라 비교 도구에는 배정 팔레트·글꼴, 모션 시간, 포커스 링, 보라색 금지 같은 시스템 부분만 적용했습니다.

### README 번역

README.md(한국어)에 언어 선택 줄을 넣고 [README.en.md](README.en.md) · [README.zh-CN.md](README.zh-CN.md) · [README.ja.md](README.ja.md)를 만들었습니다. README를 고치면 세 번역도 같이 고칩니다 ([AGENTS.md](AGENTS.md)).

## 현재 상태부터 재개

기존 로컬 저장소에서 `git pull --ff-only`를 실행합니다. 다른 머신에서는 `git clone https://github.com/quasar2yh/design-skill-combo.git`으로 시작합니다.

```sh
npm ci
npm run setup
npm run bench -- --preset standard,prototype,features --dry-run   # 남은 실행 2개가 보여야 합니다
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI, 스크린샷용 Chrome 또는 Edge입니다. 갤러리만 열려면 `npm run serve`를 실행하고 브라우저에서 `http://localhost:4173/`을 엽니다.

사용 한도에 걸리면 실행이 멈추고, 해당 결과의 `meta.json`에 `status: "limit"`과 한도가 풀리는 시각이 남습니다. 한도가 풀린 뒤 같은 명령을 다시 실행하면 성공한 결과는 건너뜁니다.

**남은 실행 — taste-skill 랜딩 2개** (실행당 1시간 이상)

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
   - landing: 1440px 갤러리 스크린샷 외에 모바일 390px 화면도 확인합니다.
3. 메모를 갱신합니다.
   - [notes/landing.md](notes/landing.md)의 "4개 중 2개 완료" 문구를 고칩니다.
   - RESULTS.md의 관찰과 "아직 끝나지 않은 조합" 문장, README의 결과 요약(실행 횟수, 진행 중 표시)을 고칩니다.
   - 랜딩이 다 끝나면 README 비교 이미지 목록(네 언어 모두)에 `docs/compare/landing.jpg`를 더합니다.
4. 사용 한도로 멈춘 실행은 품질 평가에서 뺍니다. 갤러리에 올리기 전에 `work/` 같은 git 밖 폴더로 옮깁니다. `npm run site`는 `docs/results/` 안의 모든 결과를 갤러리에 넣습니다.

## 새 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고 이어서 진행해줘. 갤러리 개선 시안(`docs/proposals/`) 중 내가 고른 것을 `docs/index.html`에 반영하고, 사용 한도가 막 풀린 시점이면 남은 taste-skill 랜딩 2개(`--timeout 120`)를 단독으로 돌려줘. 스크린샷·요구 항목 검사·갤러리·비교 이미지를 갱신하고, 결과를 직접 확인해서 `notes/`, RESULTS.md의 관찰, README(네 언어)의 결과 요약을 고쳐줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 RESUME.md에 기록하고 GitHub에 push 해줘.
