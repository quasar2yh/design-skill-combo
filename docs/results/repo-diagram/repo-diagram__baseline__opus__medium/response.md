아키텍처 다이어그램을 HTML 파일 하나로 만들었습니다. 브라우저에서 바로 열면 되고, 외부 라이브러리 없이 동작합니다.

**파일:** `architecture-diagram.html` (작업 폴더 최상위)

헤드리스 Chrome으로 스크린샷을 찍어 보니 처음에 글자가 상자를 넘치는 곳이 있어 고쳤고, 고친 뒤 화면을 다시 확인했습니다. 상자를 클릭했을 때의 강조 기능은 따로 눌러 보며 시험하지는 않았습니다.

**구성**
- **가로 4개 구역:** 외부 → 저장소 안 설정·입력 → 스크립트 → 생성 산출물. 맨 아래에는 모든 스크립트가 공통으로 쓰는 `scripts/lib.mjs` 띠가 있습니다.
- **5단계 흐름:**
  1. `npm run setup` (`setup-skills.mjs`): 스킬 저장소를 받아 `.cache/src`, `.cache/plugins`를 만듭니다.
  2. `npm run bench` (`run.mjs`): Claude CLI를 실행하고, 작업 폴더를 거쳐 `docs/results/<prompt>/<run-id>/`에 결과를 남깁니다.
  3. `npm run shots` (`shots.mjs`): Chrome으로 결과 HTML을 찍어 `shots/*.jpg`를 만들고 `meta.json`의 `shots`를 갱신합니다.
  4. `npm run site` (`build-site.mjs` → `summary.mjs`): `index.json`을 만들고 README 표를 갱신합니다.
  5. `npm run serve` (`serve.mjs`): `docs/index.html` 갤러리를 브라우저에 띄웁니다.
- **화살표:** 화살표마다 실제 함수나 인자 이름을 적었습니다. 예를 들어 `spawn(CLAUDE, buildArgs())`, `collectOutputs() · cleanEvent() · scrub()`, `fetch("results/index.json")`, `r.base + shots[].thumb` 같은 식입니다.

**외부와 저장소 안 구분**
- **외부:** 주황 점선입니다. GitHub 스킬 저장소 5개와 git CLI, Claude Code CLI, Chrome/Edge/Chromium(playwright-core로 실행), Pretendard 폰트 CDN, 갤러리를 보는 웹 브라우저가 여기에 해당합니다.
- **저장소 밖 로컬 폴더:** 보라 점선입니다. 작업 폴더 `WORK_DIR`는 기본값이 `os.tmpdir()/design-skill-bench`라서 저장소 밖에 있습니다. 실행 중인 모델이 다른 결과나 하네스 코드를 읽지 못하게 하려는 의도라고 코드 주석에 적혀 있습니다.
- **저장소 안:** 설정·입력은 파랑, 스크립트는 검정 굵은 테두리, 산출물은 초록입니다.

**근거 표시**
- 모든 상자의 오른쪽 아래에 근거 파일을 적었습니다.
- 상자를 클릭하면 연결된 화살표만 빨갛게 강조되고, 아래 패널에 근거가 된 코드 위치와 설명이 나옵니다.
- 다이어그램 아래에는 단계마다 읽는 것, 만들어 넘기는 것, 외부 의존을 정리한 표가 있습니다.

`fixtures/`, `notes/`, `README.md`는 코드가 읽거나 쓰지만 이 저장소에는 아직 없습니다. 그래서 회색 점선 상자에 `*`를 붙여 따로 구분했습니다. `.cache/`, `docs/results/`처럼 실행하면 생기는 폴더도 지금은 없으며, 아래 참고 사항에 함께 적어 두었습니다.