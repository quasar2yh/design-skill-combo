작업 폴더에 `architecture.html` 파일을 만들었습니다. 브라우저에서 바로 열 수 있습니다. 브라우저에서 직접 렌더링해 보지는 않았기 때문에, 화살표와 라벨이 일부 겹칠 수 있습니다.

**들어 있는 내용**
- **SVG 다이어그램:** `package.json`의 스크립트 순서(setup → bench → shots → site → serve)에 맞춰 단계를 배치했습니다. 각 단계마다 어떤 설정을 읽고, 어떤 함수가 일하고, 무엇을 만들어 다음 단계로 넘기는지 보여 줍니다.
- **색으로 구분한 네 가지 요소:**
  - 저장소 안 스크립트: 파랑
  - 설정·입력 파일: 초록
  - 생성되는 산출물: 보라
  - 외부 요소: 주황 점선. 스킬 GitHub 저장소 5개와 git, Claude Code CLI, 임시 작업 폴더 `WORK_DIR`, playwright로 띄우는 Chrome/Edge, 사용자 브라우저가 여기에 해당합니다.
- **근거 표시:** 모든 노드 아래 회색 글씨로 근거 파일과 함수 이름을 적었습니다(예: `findClaude() · scripts/lib.mjs`).
- **단계별 표:** 다이어그램 아래에 단계마다 "읽는 것 / 핵심 함수 / 만드는 것 → 다음 단계"를 정리했습니다.

**핵심 흐름**
1. `bench.config.json`의 `skills` 설정으로 `setup-skills.mjs`가 스킬 저장소를 받아 `.cache/plugins/`에 넣습니다.
2. `run.mjs`가 설정과 `prompts/<id>.md`로 실행 목록을 만들고, 임시 폴더 `WORK_DIR`에서 `claude`를 실행합니다(`spawn`).
3. 실행 결과는 `docs/results/<prompt>/<run-id>/`에 저장됩니다(`meta.json`, `output/`, `transcript.jsonl`, `response.md`, `command.txt`).
4. `shots.mjs`가 결과 HTML을 브라우저로 열어 스크린샷을 찍고, 그 정보를 `meta.json`에 추가합니다.
5. `build-site.mjs`가 모든 결과를 모아 `docs/results/index.json`을 만들고, `summary.mjs`가 이를 읽어 `README.md`의 결과 표를 갱신합니다.
6. `serve.mjs`가 `docs/`를 서빙하면, `docs/index.html`이 `index.json`을 불러와 갤러리를 보여 줍니다.

`fixtures/`, `notes/`, `README.md`는 코드가 참조하지만 현재 작업 폴더에는 없습니다. 코드에 나오기 때문에 다이어그램에는 넣었고, 페이지 하단에 이 점을 적어 두었습니다.