**잠정 관찰** — 5개 조건 중 2개만 끝났습니다 (2026-12-08). archify, diagram-design, visual-explainer는 아직 결과가 없습니다.

두 결과를 [정답](https://github.com/quasar2yh/design-skill-combo/blob/main/fixtures/README.md)과 상자·화살표 하나씩 대조했고, 결과가 "현재 폴더에서 확인한 점"으로 적은 내용도 고정 사본(`fixtures/repo-diagram/`)에서 직접 확인했습니다.

- **두 결과 모두 정답의 흐름을 빠짐없이 그렸고, 없는 것을 지어내지 않았습니다**: 스크립트 7개, `.cache/src` → `.cache/plugins`, 저장소 밖 작업 폴더, `claude` CLI 실행(`--plugin-dir`·`--settings`·stream-json), `meta.json`·`transcript.jsonl`·`command.txt`·`response.md`·`output/`, playwright-core로 찍는 스크린샷, `index.json` → `docs/index.html`, README 표까지 맞습니다. 외부 요소로는 정답의 셋(GitHub 스킬 저장소, Claude Code CLI, Chrome/Edge) 외에 갤러리 코드에 실제로 있는 Pretendard 웹폰트와 GitHub 이슈 투표 링크도 찾아 넣었습니다. 상자마다 근거 위치(`파일:줄`)를 달았습니다.
- **고정 사본의 빈틈까지 읽었습니다**: 둘 다 사본에 `README.md`가 없어 `summary.mjs`가 실패한다는 점과, `prompts/`에 wireframe만 있어 다른 프롬프트는 실행이 멈춘다는 점을 짚었고, 그런 경로는 점선 상자로 따로 표시했습니다. 모두 사본에서 사실로 확인했습니다.
- **모델만 (Opus `high`)**: 12.5분 · $2.88. 번호 붙은 흐름 12개, 마우스를 올리면 연결이 강조되는 그림, 단계별 표(읽는 것 → 만드는 것 → 근거)가 있습니다. 그림이 1440px보다 넓어 오른쪽 끝("npm run serve", 사용자 브라우저)은 가로로 스크롤해야 보입니다.
- **auto**: 17.3분 · $4.19로 더 오래 걸리고 비쌌습니다. 스킬 다섯 개가 설치돼 있었지만 어느 스킬도 부르지 않았습니다. 단계 다섯 칸으로 나눈 그림이 1440px 안에 들어오고, 8단계 읽기 안내와 스크립트별 읽기 → 쓰기 표를 붙였습니다. 상자 하나에서 `git fetch` 명령 글자가 잘립니다.
