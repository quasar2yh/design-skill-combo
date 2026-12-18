다이어그램을 `architecture.html` 한 파일로 만들었습니다(작업 폴더 최상위). 브라우저에서 바로 열면 됩니다. 헤드리스 Chrome으로 렌더링해 배치를 확인했고, 박스 밖으로 넘치는 글자는 없었습니다.

**담긴 내용**
- **전체 흐름:** `setup-skills.mjs` → `run.mjs` → `shots.mjs` → `build-site.mjs` → `serve.mjs` → `docs/index.html` 순서입니다. 각 단계가 읽는 설정·파일과 다음 단계에 넘기는 산출물을 표시했습니다.
- **실행 1건의 내부:** `runCell()`이 프롬프트를 읽고 Claude Code를 띄워 결과를 저장하기까지의 8단계입니다.
- **갤러리:** 화면별로 어떤 함수가 어떤 데이터를 읽는지 표로 정리했습니다.
- **구분과 근거:** 저장소 파일, 생성 산출물, 저장소 밖 임시 폴더, 외부(GitHub 저장소·CLI·브라우저·CDN)를 색과 테두리로 나눴습니다. 주요 요소에는 근거 파일과 줄 번호를 붙였습니다.

**그리면서 확인한 문제** (지금 폴더 상태 기준이며, 코드는 고치지 않았습니다)
- `npm run site`는 `index.json`을 만든 뒤, `README.md`가 없어서 `summary.mjs`에서 실패합니다.
- `--preset standard`의 18건 중 10건은 `prompts/diagram.md`가 없어 실행할 수 없습니다. `--dry-run`에서는 드러나지 않습니다.
- 실행 결과가 하나도 없으면 `docs/results/` 폴더가 없어 `build-site.mjs`도 실패합니다.

`README.md`, `fixtures/`, `notes/`, `docs/results/`는 이 폴더에 없습니다. 원본 저장소에는 있는데 복사에서 빠진 것이라면 위 문제 일부는 해당하지 않습니다.

실제 벤치 실행, 스킬 내려받기, 스크린샷 촬영은 하지 않았으므로 그 부분의 흐름은 코드를 읽고 그린 것입니다. 실패 사례는 저장소 복사본에서 `--dry-run`, `build-site.mjs`, `summary.mjs`를 돌려 확인했습니다.