다이어그램을 HTML 한 파일로 만들었습니다. 브라우저에서 바로 열면 되고, 외부 스크립트나 CDN 없이 동작합니다.

**결과물:** `<work>\repo-diagram__baseline__haiku__high\architecture-diagram.html`

**구성**
1. **전체 구조 · 데이터 흐름**: 6단계(입력 → 준비 → 실행 → 스크린샷 → 집계 → 갤러리 제공)를 상자와 화살표로 그렸습니다. 상자는 입력 파일, 스크립트, 생성물, 외부 요소를 색으로 구분하고, 각 상자에 근거 파일과 줄 번호를 붙였습니다.
2. **프롬프트 1개의 단계별 추적**: `prompts/wireframe.md`가 셀 `wireframe__baseline__opus__high`로 바뀌어 갤러리까지 가는 13단계를 표로 정리했습니다. 단계마다 파일, 줄, 함수, 입력, 다음 단계로 넘기는 출력이 있습니다.
3. **외부 vs 내부**: 스킬 GitHub 저장소 5개(커밋 고정), Claude Code CLI, 모델(CLI의 `--model`로만 지정), 브라우저(playwright-core), GitHub 이슈 링크는 외부입니다.
4. **파일 계약**: `meta.json`의 필드를 누가 쓰고 누가 읽는지 정리했습니다.

**확인한 사실**
- `npm run site` 단계는 현재 사본에서 실패합니다. `build-site.mjs`는 `docs/results/index.json`을 쓰지 못하고(ENOENT), `summary.mjs`는 같은 파일을 읽지 못합니다(ENOENT). 두 스크립트를 실제로 실행해 확인했고, 이 사본에 `docs/results/`가 없기 때문입니다. 먼저 `npm run bench`를 돌려야 합니다.
- `bench.config.json`의 presets는 `diagram`과 `prototype` 프롬프트를 참조하지만 `prompts/`에는 `wireframe.md`만 있습니다. 이 셀들은 `crash`로 기록됩니다.
- `README.md`가 없어서 `summary.mjs`는 결과 표를 쓸 곳이 없습니다.
- `scripts/`에서 Anthropic API를 직접 호출하는 코드는 없습니다. 모델 호출은 CLI 안에서만 일어납니다.

**그리지 않은 것**: 스킬 저장소 내부 내용, Claude CLI 내부 동작, 스크린샷 이미지 자체. 저장소 코드에 근거가 없거나 외부 블랙박스이기 때문입니다.

**검증 범위**: 태그 균형만 확인했습니다. 브라우저에서 시각적으로 렌더링해 보지는 않았습니다.