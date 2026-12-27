# Design Skill Combo

- 이전 실험을 이어서 실행하거나 결과를 게시할 때는 [RESUME.md](RESUME.md)를 먼저 읽는다. 실행할 조합은 `npm run bench -- --preset standard --dry-run`으로 확인한다. RESUME.md에는 현재 상태와 할 일만 두고, 끝난 일은 [notes/history.md](notes/history.md) 맨 위로 옮긴다.
- 새 기능이나 평가 기준은 `mattpocock-skills:grilling`으로 정하고, 정해진 용어는 [GLOSSARY.md](GLOSSARY.md), 되돌리기 어려운 결정은 [docs/adr/](docs/adr/)에 쓴다. 커밋 전에는 `mattpocock-skills:code-review`로 검토한다.
- 조사(웹 검색, 저장소 조사, research 같은 스킬)는 [notes/research/](notes/research/README.md)에 날짜를 붙인 한국어 요약으로 남기고 목록에 한 줄 더한다. 형식은 그 README의 "쓰는 법"을 따르고, 스킬이 만든 긴 보고서와 중간 메모는 git 밖 `work/research/`에 둔다.
- 비교에 쓰는 프롬프트와 스킬 커밋은 `prompts/`와 `bench.config.json`을 기준으로 유지한다. 프롬프트를 바꿔 실험할 때는 새 ID를 사용한다. FSS 단계의 문구(`prompts/fss/`)도 실행 결과가 있으면 바꾸지 않는다.
- 실행 격리(`scripts/run.mjs`의 CLI 인자, `scripts/codex.mjs`의 격리 설정, `bench.config.json`의 `run`)를 바꾸면 [HOW-IT-WORKS.md](HOW-IT-WORKS.md)와 README의 "실행 환경"을 함께 고친다.
- 산출물이 바뀌면 `npm run update`(shots → judge → public → site)와 `npm run compare`를 차례로 실행하고 갤러리를 확인한다. README는 기능·설치 안내와 짧은 실행 환경 설명·결과 요약만 두고, 결과 표·관찰·한계는 [RESULTS.md](RESULTS.md)에 쓴다. README.md(한국어)를 고치면 README.en.md · README.zh-CN.md · README.ja.md도 같은 내용으로 맞춘다. 사용 한도로 멈춘 실행은 같은 명령으로 이어서 끝내고(`meta.json`의 `pauses`에 남는다), 끝나기 전에는 갤러리와 품질 평가에 넣지 않는다.
