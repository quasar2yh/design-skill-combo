다이어그램을 `prompt-to-gallery.html` 한 파일로 만들었습니다. 브라우저에서 바로 열립니다. 스킬의 두 검사 스크립트(`self_check`, `verify_geometry`)는 지적 사항 없이 통과했습니다. Python Playwright가 없어서 스킬의 PNG 미리보기 대신 headless Chrome으로 화면을 찍어 직접 확인했습니다.

**페이지 구성**

다이어그램 하나에 상자를 9개 넘게 넣지 않는다는 스킬 규칙 때문에 그림을 둘로 나눴습니다. 두 그림은 `docs/results/<prompt>/<run-id>/` 폴더에서 이어집니다.

- **① 생성:** 프롬프트에서 `docs/results`까지.
  - `setup-skills.mjs`가 `bench.config.json`의 `skills`를 읽고 GitHub에서 고정 커밋을 받아 `.cache/plugins/<id>/`를 만듭니다.
  - `run.mjs`는 설정, `prompts/<id>.md`, 플러그인 폴더(`--plugin-dir`)를 받아 `claude -p`를 실행합니다.
  - Claude Code는 저장소 밖 작업 폴더(`os.tmpdir()/design-skill-bench`)에 결과를 씁니다. `collectOutputs`가 이를 결과 폴더로 옮기고, `run.mjs`가 `meta.json`, `transcript.jsonl` 등을 남깁니다.
- **② 게시:** `docs/results`에서 웹 갤러리까지.
  - `shots.mjs`가 Chrome·Edge로 스크린샷을 찍어 같은 폴더에 `shots/`와 `meta.shots`로 돌려놓습니다.
  - `build-site.mjs`가 모든 `meta.json`과 설정을 모아 `index.json`을 만듭니다.
  - `serve.mjs`가 `docs/`를 `localhost:4173`으로 제공하고, 갤러리(`docs/index.html`)가 `index.json`을 `fetch`해서 화면을 그립니다.
- **파일 핸드오프 표:** 파일·폴더마다 만드는 쪽, 읽는 쪽, 근거가 되는 `파일:줄`을 정리했습니다.
- **요약 카드 3개:** `run.mjs`의 실행 규칙, 외부와 저장소의 경계, 그리지 않은 것.

**외부와 내부 구분:** 다른 저장소, CLI, 브라우저처럼 외부에서 가져오는 것은 "외부에서 가져옴" 영역에 넣고, 이들과 주고받는 화살표를 파란색으로 그렸습니다. 저장소 밖 임시 폴더는 따로 점선 영역으로 분리했습니다.

**근거 표시:** 모든 상자 오른쪽 위에 근거 파일과 줄 번호를 적었습니다(예: `lib.mjs:12`, `run.mjs:330`). 표에 적은 줄 번호도 소스와 하나씩 대조했습니다.

**코드에는 나오지만 이 저장소 스냅샷에 실제로 없는 것**

- `fixtures/`, `notes/`, `README.md`는 코드가 참조하지만 지금 저장소에는 없어서, 표에 "선택, 현재 없음"으로 표시했습니다.
- `summary.mjs`가 README.md를 고치는 단계는 갤러리로 가는 경로가 아니어서 표에만 넣었습니다.
- GitHub Pages는 `run.mjs:130` 주석에만 나오고 배포 스크립트가 없어서 그리지 않았습니다.

**스타일:** 비대화형 실행이라 디자인 스킬의 첫 실행 질문(브랜드 스타일 지정)을 건너뛰고 기본 스타일을 썼습니다.

생성용 스크립트는 임시 폴더에만 있고, 작업 폴더에 추가된 파일은 `prompt-to-gallery.html` 하나입니다.