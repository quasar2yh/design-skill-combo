# Design Skill Combo

- 이전 실험을 이어서 실행하거나 결과를 게시할 때는 [RESUME.md](RESUME.md)를 먼저 읽는다. 실행할 조합은 `npm run bench -- --preset standard --dry-run`으로 확인한다.
- 비교에 쓰는 프롬프트와 스킬 커밋은 `prompts/`와 `bench.config.json`을 기준으로 유지한다. 프롬프트를 바꿔 실험할 때는 새 ID를 사용한다.
- 산출물이 바뀌면 `npm run shots`, `npm run site`, `npm run compare`를 차례로 실행하고 갤러리를 확인한다. README는 기능·설치 안내와 짧은 결과 요약만 두고, 결과 표·관찰·한계는 [RESULTS.md](RESULTS.md)에 쓴다. README.md(한국어)를 고치면 README.en.md · README.zh-CN.md · README.ja.md도 같은 내용으로 맞춘다. 사용 한도로 멈춘 실행은 메타데이터에 기록하고 품질 평가에서 제외한다.
