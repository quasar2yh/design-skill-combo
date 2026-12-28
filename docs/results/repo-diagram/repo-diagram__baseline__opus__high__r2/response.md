저장소 파일을 모두 읽고 다이어그램을 HTML 파일 하나로 만들었습니다. 헤드리스 Chrome으로 렌더링해서 상자 안 글자가 넘치거나 겹치는 곳이 없는지 확인했습니다.

**결과물:** `pipeline-diagram.html` (작업 폴더 바로 아래, 브라우저에서 바로 열립니다)

**다이어그램 구성**
- **세 구역:**
  - **저장소 밖**(주황 점선 상자): GitHub 스킬 저장소 5개, git CLI, Claude Code CLI, `WORK_DIR` 임시 폴더, playwright-core와 Chrome/Edge, 사용자 브라우저, 폰트 CDN, GitHub 링크
  - **이 저장소의 입력 파일**(파랑): `bench.config.json`, `prompts/`, `package.json`, `scripts/lib.mjs`
  - **스크립트**(검정)와 **스크립트가 만드는 파일**(초록)
- **6단계 흐름:**
  1. `setup-skills.mjs` → `.cache/src`, `.cache/plugins`
  2. `run.mjs` → Claude Code를 실행하고 `docs/results/<prompt>/<run-id>/`에 `meta.json`, `transcript.jsonl`, `response.md`, `command.txt`, `output/` 저장
  3. `shots.mjs` → `shots/` 저장, `meta.json`의 `shots[]` 갱신
  4. `build-site.mjs` → `index.json` 생성, 이어서 `summary.mjs` → `README.md` 표 갱신
  5. `serve.mjs` → `docs/`를 `localhost:4173`으로 서빙
  6. `docs/index.html` 갤러리가 위 파일들을 읽어 화면에 표시
- **화살표는 네 종류**입니다: 만들기·기록, 읽기, 외부 호출, HTTP. 스크립트가 읽는 설정 키(`presets`, `variants`, `run.*` 등)는 스크립트 상자 안에 파란 칩으로 표시했습니다.
- **근거 표시:** 주요 상자마다 오른쪽 아래에 근거 위치(`run.mjs:199-221` 같은 파일:줄)를 적었습니다. 상자에 마우스를 올리면 그 상자와 연결된 흐름만 강조됩니다.
- **다이어그램 아래 표 세 개:**
  - 설정 키와 파일별로 어느 스크립트가 읽고 쓰는지 정리한 표
  - `meta.json` 필드마다 누가 채우고 누가 쓰는지 정리한 표 (단계 사이를 잇는 핵심 파일입니다)
  - 근거 파일 목록

**이 저장소에서 확인한 것**
- **`README.md`가 없습니다.** `summary.mjs`가 이 파일을 읽고 고쳐 쓰기 때문에, 지금 상태로 `npm run site`를 돌리면 `summary.mjs` 단계에서 실패합니다. 코드를 보고 내린 판단이고 직접 실행해 보지는 않았습니다.
- **코드가 참조하지만 저장소에 없는 것들:** `notes/`, `fixtures/`, 그리고 presets가 가리키는 `diagram`·`prototype` 프롬프트 파일입니다. 지어내지 않고 빗금 상자나 "없음" 표시로만 그렸습니다.
- **`.cache/`와 `docs/results/`는 아직 없습니다.** 1~4단계를 실행해야 생기므로, 지금 바로 `npm run serve`로 열면 갤러리가 `index.json`을 불러오지 못합니다.
- **`repoUrl`은 `package.json`에서 옵니다.** `bench.config.json`에 `site` 키가 없어서, 갤러리의 `repoUrl`은 `package.json`의 `repository` 값이 쓰입니다.