다이어그램을 **`pipeline-diagram.html`** 한 파일로 만들었습니다. 브라우저에서 바로 열면 되고 외부 리소스는 쓰지 않습니다. 헤드리스 Chrome으로 렌더링해서 상자 안 글이 넘치지 않는지 확인했습니다.

**다이어그램 구성**
- **열(왼쪽→오른쪽):** 입력·설정 → ① `npm run setup` → ② `bench` → ③ `shots` → ④ `site` → ⑤ `serve` → 브라우저. 열 머리의 명령은 `package.json`의 `scripts`에 있는 그대로입니다.
- **외부와 내부 구분:**
  - **외부:** 맨 위 보라색 점선 띠에 모았습니다. GitHub 스킬 저장소 5개, `git` CLI, Claude Code CLI(`findClaude()`), playwright-core와 Chrome/Edge, 사용자 브라우저, Pretendard CDN, GitHub 이슈 링크입니다.
  - **저장소 안:** 코드는 흰 상자, 설정·입력은 주황, 생성물은 초록으로 칠했습니다.
  - **저장소 밖 임시 폴더:** `WORK_DIR`(`os.tmpdir()/design-skill-bench`)은 빗금으로 따로 표시했습니다.
- **설정 읽기:** `bench.config.json`, `prompts/`, `package.json`, `notes/`에서 나가는 선을 색으로 구분했습니다. 각 스크립트 상자에는 실제로 읽는 키를 같은 색으로 적었습니다(예: run.mjs는 `presets · variants · models · efforts · run`).
- **데이터 흐름:** `.cache/src` → `.cache/plugins` → `--plugin-dir` → `claude -p` → 작업 폴더 → `collectOutputs()` → `docs/results/<prompt>/<run-id>/` → `shots/` → `index.json` → `docs/index.html` 순서입니다.
- **근거 표시:** 모든 상자 아래에 `파일:줄`을 적었습니다. 화살표의 근거는 정보 패널에 나옵니다.
- **선택 기능:** 상자를 누르면 연결된 흐름만 남고, 아래 패널에 "읽는 것 / 넘기는 것"이 근거와 함께 정리됩니다. `#node=s-run`처럼 주소에 붙여 열면 처음부터 그 상자가 선택된 상태로 열립니다.
- **아래쪽 설명:** 8단계 요약, 스크립트별 읽기→쓰기 표, 현재 폴더 상태 정리가 이어집니다.

**작업 중에 발견한 점** (다이어그램에는 회색 점선 상자로 표시했습니다)
- **프롬프트 파일 부족:** `prompts/`에는 `wireframe.md`만 있습니다. presets가 부르는 `diagram`과 `prototype` 실행은 `loadPrompt()`에서 오류가 나고 `crash`로 기록됩니다.
- **README.md 없음:** 그래서 `npm run site`의 두 번째 단계인 `summary.mjs`가 실패합니다. 다만 `index.json`은 그보다 먼저 만들어지므로 갤러리는 영향을 받지 않습니다.
- **나머지 폴더:** `.cache/`와 `docs/results/`는 아직 실행하지 않아서 없습니다. `fixtures/`와 `notes/`는 없어도 코드가 건너뛰므로 문제가 없습니다.

`scripts/lib.mjs`는 모든 스크립트가 가져다 쓰는 모듈이라 화살표 대신 맨 아래 띠로 따로 그렸습니다. 띠를 누르면 스크립트마다 가져다 쓰는 이름 목록이 나옵니다.