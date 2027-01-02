# 벤치마크 이어서 진행하기

이 파일에는 현재 상태와 할 일만 둡니다. 끝난 일은 [notes/history.md](notes/history.md)로 옮깁니다. 프롬프트별 관찰은 `notes/<프롬프트>.md`, 용어는 [GLOSSARY.md](GLOSSARY.md), 되돌리기 어려운 결정은 [docs/adr/](docs/adr/), 조사한 내용은 [notes/research/](notes/research/README.md)에 있습니다.

## 현재 상태 (2027-01-03)

- 갤러리에 프롬프트 32개, 실행 274회(Claude 258 · GPT 16)가 있습니다. 웹 페이지 110회와 슬라이드 84회에는 모두 현재 평가(Opus 5.5 `high`)가 있습니다. 슬라이드는 실행마다 3번 채점한 기준별 중앙값이고, 기준 예시는 쓰지 않습니다([ADR 0012](docs/adr/0012-slides-judged-without-anchors.md)). 게임과 애니메이션 장면 80회는 채점하지 않습니다([ADR 0009](docs/adr/0009-games-and-scenes-are-not-scored.md)).
- 갤러리는 시작 페이지(`docs/index.html`)와 매체 페이지(웹 페이지 `docs/web/`, 슬라이드 `docs/slides/`, 게임 `docs/games/`, 애니메이션 장면 `docs/scenes/`)로 나뉩니다([ADR 0004](docs/adr/0004-gallery-medium-pages.md)). 게임 28회는 2단계까지의 22회, 러너 · 구체의 threejs-game-skills 2회(기본 · FSS), Opus 5.6 `max` 4회(threejs-graphics의 러너 · 간단과 드론 슈터 · 구체적, threejs-game-skills의 드론 슈터 · 구체적과 러너 · 구체적)이고, 애니메이션 장면 52회는 파일럿 8회, 2단계 27회, Opus 5.6 `max` 17회(용 · 칠석 · 사원의 간단 · 구체적과 네온 · 이어폰의 간단마다 기준선과 threejs-cinematic, 펭귄 · 간단의 기준선)입니다. 매체 페이지의 탭은 갤러리 · 나란히 비교 · 평가 · 토너먼트이고, 게임과 장면에는 평가 탭이 없습니다. 좋아요와 우승작은 `bench.config.json`의 `site.votesEndpoint`가 비어 있어 아직 각 브라우저에만 남습니다.
- 반복 실행은 앞으로 조건당 2개(#1, #2)까지입니다. 이미 있는 다이어그램의 `#3`은 그대로 둡니다. 영상은 토큰과 저장 용량이 많이 들어 반복 실행을 하지 않습니다.
- three.js 스킬 묶음 다섯 개를 FSS 방식([GLOSSARY.md](GLOSSARY.md))으로 돌릴 수 있습니다. 시험 6회 가운데 3회가 끝났습니다. 첫 1회와 견줄 기본 실행은 갤러리에 있고, 두 회는 아직 `work/wt`에만 있습니다(할 일 8번).
- 사용 한도로 멈춘 실행은 같은 명령으로 이어서 끝냅니다([ADR 0011](docs/adr/0011-keep-runs-stopped-by-a-limit.md)). GPT-6.3 Astra의 와이어프레임 기준선과 데이터 차트 visual-explainer 2회를 이어서 끝냈고, `meta.json`에 중단 기록이 1건씩 있습니다. Claude 실행도 이어서 끝낼 수 있고, 합친 시간 · 비용이 맞는 것을 2026-12-30에 확인했습니다.
- 같은 Claude Code 버전(2.1.351)으로 시간 · 비용을 비교할 수 있는 웹 페이지 조건은 다이어그램의 스킬 다섯 변형과, 와이어프레임을 뺀 일곱 프롬프트의 모델만 쓴 실행(Opus `low` · `medium` · `high`, Sonnet `high`, 다이어그램을 뺀 여섯은 Haiku `high`도)입니다. 나머지 프롬프트의 스킬 실행은 2.1.334 · 2.1.337의 첫 실행뿐입니다.
- **이 컴퓨터에만 있는 작업** (2026-12-28): 아래 작업 폴더에 실행 결과나 재개 상태가 있습니다. 다른 컴퓨터에서 같은 조합을 돌리기 전에 확인합니다.
  - `work/wt`(브랜치 `game-scene-harness`): FSS 시험 2회와 `scripts/lib.mjs` 수정(할 일 8번)

## 할 일

**어디서 시작할까** (2027-01-02 기준)

- 진행 중: 7번의 26회 가운데 남은 6회입니다(2027-01-02 사용자가 다시 시작). 펭귄의 threejs-cinematic을 2027-01-03 05:01에 시작했습니다. 이 컴퓨터의 `work/gpt`(브랜치 `opus-5.6-max-runs`)에서 돌립니다. 이때 로그인한 계정의 주간 한도는 2027-01-07 20:00에 풀립니다. 한 번에 하나씩 돌리므로, 이어 하기 전에 돌고 있는 실행이 없는지 확인합니다.
- 확인 없이 할 수 있는 일, 이 순서대로: 8번의 끝난 2회를 갤러리에 올리기 → 2번의 문서 → 4번 → 6번의 하네스 준비. 8번을 시작하기 전에 그 폴더를 쓰는 다른 세션이 없는지 확인합니다.
- 사용자를 기다리는 일: 1번(Apps Script 주소), 슬라이드에 기준 예시를 쓰지 않기로 한 것 확인([ADR 0012](docs/adr/0012-slides-judged-without-anchors.md)), 7번(26회 뒤의 나머지 조합, Sonnet 5.6 여부), 8번의 남은 3회, 5번의 "2단계 뒤에 정할 것".

1. **좋아요 · 우승작 연결**: 사용자가 [votes/SETUP.md](votes/SETUP.md) 순서대로 Apps Script를 배포하고 주소(…/exec)를 주면 `site.votesEndpoint`에 넣고 `npm run site`를 돌립니다.
2. **슬라이드 벤치마크 문서**: 1–3단계 84회의 실행과 평가는 모두 끝났습니다. 아래 "슬라이드 벤치마크 계획"에서 남은 것은 순서 7의 문서뿐입니다. `notes/slides-*.md`는 아직 하나도 없고, [RESULTS.md](RESULTS.md)의 관찰과 README(네 언어)의 결과 요약에도 슬라이드가 없습니다. 재료는 아래 "파일럿 결과" · "2단계 결과" · "3단계 결과"입니다.
3. **GPT 파일럿**: GPT-6.2 Sol과 GPT-6.3 Astra의 `xhigh` 12회를 모두 채점해 갤러리에 반영했습니다. 앞서 완료한 GPT-6.2 Astra 다이어그램 기준선도 있습니다. 자세한 결과는 [RESULTS.md](RESULTS.md)에 있습니다.
   - **랜딩 추가 비교** (2026-12-29): GPT-6.2 Sol과 GPT-6.3 Astra `xhigh`의 기준선 두 회를 완료했습니다. Sol `taste-skill`, Astra `taste-skill` 순으로 남았습니다. 한 번에 하나씩 실행하고 완료할 때마다 `main`에 올립니다. 각 실행 전에 Codex의 5시간 한도와 주간 한도를 확인합니다. 데이터 차트 기준선은 두 모델 모두 게시돼 있습니다.

4. **웹페이지 평가 흔들림 재기**: 슬라이드는 같은 자료를 다시 채점하면 12개 중 5개가 1.5–3.5점 달라져 3번 채점으로 바꿨습니다. 웹페이지 110회 가운데 기준 예시를 뺀 100회도 `node scripts/judge.mjs --trial work/web-trial --only diagram,mermaid-redraw,explainer__,data-chart,wireframe,prototype,landing`로 한 번 더 채점해(약 $18) 흔들림을 재고, 3번 채점을 넓힐지 정합니다. 다른 실행과 5시간 한도를 나눠 쓰지 않을 때 돌립니다. `--dry-run`을 붙이면 대상 100회가 보입니다.
5. **게임 · 애니메이션 장면 벤치마크**: 아래 "게임 · 애니메이션 장면 벤치마크 계획"을 따릅니다. 구조 · 프롬프트 · 스킬 · 파일럿 규모는 2026-12-25에 승인됐습니다. 순서 2의 하네스 준비(2026-12-25)와 순서 3의 파일럿 18회(2026-12-26)는 끝나 `main`에 있습니다. 순서 4의 2단계도 2026-12-27에 끝났습니다(39회 성공, 하나는 시간 상한). 채점은 2026-12-27에 그만두었습니다([ADR 0009](docs/adr/0009-games-and-scenes-are-not-scored.md)). 다음 실행은 7번입니다.
6. **영상 벤치마크**: 아래 "영상 벤치마크 계획"을 따릅니다. 구조 · 저장 · 프롬프트 · 스킬 · 파일럿 규모는 2026-12-25에 승인됐습니다. 다음은 순서 2의 하네스 준비입니다. 게임 · 장면과 같이 쓰는 부분은 `main`에 있으므로, 영상 준비는 그 위에서 합니다. 무엇을 쓰면 되는지는 5번 계획의 순서 2에 적었습니다.
7. **5.6 모델 · effort `max`로 결과 만들기** (2026-12-27 사용자 요청, 21회 끝남. 2026-12-29에 정한 26회 가운데 20회가 끝났고 나머지를 진행 중): 게임과 애니메이션 장면을 Opus 5.6 · effort `max`로 돌려 갤러리에 더합니다. 순서 4의 3단계입니다.
   - **먼저 돌릴 26회** (2026-12-29 사용자가 정함). 한 번에 하나씩, 아래 순서로 돌립니다. FSS는 비용이 가장 커서 마지막에 둡니다(순서와 FSS 비용까지 2026-12-29 승인). 실행이 하나 끝날 때마다 갤러리에 올리고 커밋해 `main`에 푸시합니다(같은 날 승인). 나머지 조합은 이 26회 뒤에 정합니다.
     1. 드론 슈터 · 구체적의 threejs-graphics → threejs-game-skills, 기본 (2회, 둘 다 끝남)
     2. 달빛 숲 러너 · 구체적의 threejs-game-skills, 기본 (1회, 끝남). 5.5의 기본과 FSS가 모두 갤러리에 있어 바로 견줄 수 있는 스킬입니다.
     3. 애니메이션 장면 프롬프트 10개의 기준선과 threejs-cinematic, 기본 (20회. 용 · 칠석 · 사원의 열두 회와 네온 · 이어폰의 네 회, 펭귄의 기준선이 끝났고, 다음은 펭귄의 threejs-cinematic). 아직 한 번도 돌리지 않은 장르 폭의 구체적 요청 4개는 넣지 않았습니다.
     4. FSS 3회: 러너 · 구체적의 threejs-game-skills, 드론 슈터 · 구체적의 threejs-graphics와 threejs-game-skills
   - **상한**: effort `max`에는 시간 상한도 비용 상한도 두지 않습니다(2026-12-27 사용자 결정). 멈춘 실행을 하네스가 끝내 주지 않으므로, 실행 기록이 계속 늘어나는지 사람이 봅니다.
   - **끝난 21회**: 게임은 threejs-graphics의 러너 · 간단과 드론 슈터 · 구체적, threejs-game-skills의 드론 슈터 · 구체적과 러너 · 구체적이고, 장면은 용 · 칠석 · 사원의 간단 · 구체적과 네온 · 이어폰의 간단마다 기준선과 threejs-cinematic, 펭귄 · 간단의 기준선입니다. 결과는 [notes/history.md](notes/history.md), 관찰은 [notes/game-runner-brief.md](notes/game-runner-brief.md) · [notes/game-shooter-full.md](notes/game-shooter-full.md) · [notes/game-runner-full.md](notes/game-runner-full.md) · [notes/scene-dragon-brief.md](notes/scene-dragon-brief.md) · [notes/scene-dragon-full.md](notes/scene-dragon-full.md) · [notes/scene-chilseok-brief.md](notes/scene-chilseok-brief.md) · [notes/scene-chilseok-full.md](notes/scene-chilseok-full.md) · [notes/scene-temple-brief.md](notes/scene-temple-brief.md) · [notes/scene-temple-full.md](notes/scene-temple-full.md) · [notes/scene-neon-brief.md](notes/scene-neon-brief.md) · [notes/scene-earbuds-brief.md](notes/scene-earbuds-brief.md) · [notes/scene-penguin-brief.md](notes/scene-penguin-brief.md)에 있습니다.
   - **비용 어림**: 5.5 결과가 있는 20회는 같은 조합의 Opus 5.5 `high`보다 비용 8.8배 · 시간 6.1배(러너 · 간단 threejs-graphics), 5.0배 · 3.8배(드론 슈터 · 구체적 threejs-graphics), 5.1배 · 5.2배(드론 슈터 · 구체적 threejs-game-skills), 5.0배 · 3.0배(러너 · 구체적 threejs-game-skills), 4.7배 · 3.9배(용 · 간단 기준선), 3.0배 · 3.1배(용 · 간단 threejs-cinematic), 3.9배 · 3.9배(용 · 구체적 기준선), 6.4배 · 4.5배(칠석 · 간단 기준선), 7.0배 · 4.7배(칠석 · 간단 threejs-cinematic), 2.4배 · 2.0배(칠석 · 구체적 기준선), 3.4배 · 2.9배(칠석 · 구체적 threejs-cinematic), 5.9배 · 3.6배(사원 · 간단 기준선), 4.7배 · 5.1배(사원 · 간단 threejs-cinematic), 5.1배 · 3.5배(사원 · 구체적 기준선), 3.4배 · 2.5배(사원 · 구체적 threejs-cinematic), 9.2배 · 7.9배(네온 기준선), 4.3배 · 3.6배(네온 threejs-cinematic), 6.7배 · 5.1배(이어폰 기준선), 9.0배 · 8.8배(이어폰 threejs-cinematic), 7.2배 · 4.3배(펭귄 기준선)였습니다. 게임 4회와 장면 16회의 배수가 달라 따로 씁니다. 각각 합친 비용과 시간으로 견주면 장면은 비용 4.6배 · 시간 3.9배, 게임은 5.6배 · 4.1배입니다. 이 배수면 남은 장면 3회가 약 $40 · 3시간, FSS 3회가 약 $920 · 55시간입니다(API 환산). 다만 5.5 `high`에서 비용이 적게 든 조합일수록 배수가 큰 편입니다. 가장 싼 여덟 회($2.67, $2.79, $3.80, $3.80, $4.10, $4.17, $4.36, $4.47)는 6.7배, 9.0배, 7.2배, 6.4배, 7.0배, 5.9배, 9.2배, 8.8배였고, 5.6의 비용은 21회 모두 $17–46 안에 있습니다. 남은 장면도 끝난 5.6 장면 17회의 평균인 $32쯤 든다면 3회는 약 $100 · 6시간입니다. 그래서 합계는 $960–1,020으로 보고, 주간 한도의 3배 안팎입니다. 절반을 넘는 몫이 FSS이고, 게임의 배수가 5.0–8.8배로 벌어져 있어 FSS는 더 들 수 있습니다. FSS는 러너 · 구체적의 5.5 실행($44–78)으로 어림했습니다. 실행이 끝날 때마다 배수를 다시 잽니다.
   - **한도**: 한 번에 하나씩, 5시간 한도가 막 풀린 때에 시작합니다. 약 $70을 넘는 실행은 한 구간 안에 끝나지 못합니다. 끝난 장면 5회는 $24–45로 한 구간의 37–67%를 썼습니다. 한 구간에 두 번을 이어 돌리면 두 번째는 도중에 멈췄다가 이어질 수 있습니다. 한도에 걸리면 멈춘 곳까지 남고, 한도가 풀린 뒤 같은 명령으로 이어 갑니다.
   - **올리기 전 확인**: 긴 실행은 CLI가 도중에 대화를 요약하고, 그 요약에 계정의 이메일 주소가 들어갈 수 있습니다. 2027-01-02부터 하네스가 저장할 때 로그인한 Claude 계정의 주소를 `[email]`로 바꿉니다. 첫 긴 실행을 올리기 전에는 `transcript.jsonl`에 주소가 없는지 한 번 더 봅니다.
   - **정하지 않은 것**: Sonnet 5.6도 돌릴지입니다. 돌리면 `sonnet-5.6`을 씁니다. 웹 페이지나 슬라이드를 5.6으로 돌리게 되면, 평가 탭의 모델 색(`docs/eval-view.js`)이 `opus` · `sonnet` · `haiku`만 알아보므로 함께 고칩니다.
   - `models`의 `opus` 값을 5.6으로 바꾸면 안 됩니다. judge도 `opus`를 써서 웹 페이지와 슬라이드 평가가 모두 낡고, 실행 ID가 5.5와 같아집니다.

   ```sh
   # 1 · 2 · 3 · 4 차례. --dry-run을 붙이면 남은 것이 보입니다
   npm run bench -- --prompt game-shooter-full --variants threejs-graphics,threejs-game-skills --models opus-5.6 --efforts max --concurrency 1
   npm run bench -- --prompt game-runner-full --variants threejs-game-skills --models opus-5.6 --efforts max --concurrency 1
   npm run bench -- --prompt scene-dragon-brief,scene-dragon-full,scene-chilseok-brief,scene-chilseok-full,scene-temple-brief,scene-temple-full,scene-neon-brief,scene-earbuds-brief,scene-penguin-brief,scene-abstract-brief --variants baseline,threejs-cinematic --models opus-5.6 --efforts max --concurrency 1
   npm run bench -- --prompt game-runner-full --variants threejs-game-skills --models opus-5.6 --efforts max --modes fss --concurrency 1
   npm run bench -- --prompt game-shooter-full --variants threejs-graphics,threejs-game-skills --models opus-5.6 --efforts max --modes fss --concurrency 1
   ```

8. **FSS 시험 6회** (3회 끝남. 2회는 갤러리에 올려야 하고, 나머지 3회는 사용자 승인 뒤): 스킬 묶음의 하위 스킬을 차례로 부르는 방식이 결과를 바꾸는지 봅니다.
   - **범위**: Opus 5.5 `high`, 구체적 요청만 씁니다. 러너 · 구체에 threejs-game-skills(첫 1회) · threejs-skills · threejs-graphics · awesome-gamedev의 FSS와 기준선의 단계 프롬프트(threejs-graphics의 문구), 신전 · 구체에 threejs-cinematic의 FSS입니다. threejs-skills는 러너 · 구체의 기본 실행이 없으므로, FSS를 돌리면 기본 실행도 1회 돌려야 견줄 수 있습니다.
   - **먼저 할 일: 끝난 2회 올리기**. 러너 · 구체적의 threejs-graphics FSS(344.1분 · $77.53)와 기준선의 단계 프롬프트(284.1분 · $57.21)가 메시지 14개씩으로 2026-12-28 08:30까지 모두 성공했습니다. `work/wt/docs/results/game-runner-full/`에만 있고, 화면을 찍거나 결과를 비교하지 않았습니다.
     - FSS 실행의 대표 파일이 점검용 화면인 `inspect.html`로 잘못 골라졌습니다. 답변에 `inspect.html?…` 주소가 나와서입니다. `work/wt`의 `scripts/lib.mjs`에 이를 고치는 수정이 커밋되지 않은 채 있습니다. 그 수정을 검토해 함께 넣고, 찍은 뒤 대표 파일이 `index.html`인지 확인합니다.
     - 그다음 `npm run update` → `npm run compare`를 돌리고, 아래 "볼 것"을 [notes/game-runner-full.md](notes/game-runner-full.md)에 적습니다. 문구가 같은 두 실행이라, 나아진 것이 스킬 때문인지 메시지를 더 보냈기 때문인지 가릴 수 있습니다.
   - **첫 1회의 관찰**: [notes/game-runner-full.md](notes/game-runner-full.md)에 있습니다.
   - **남은 3회**: 러너 · 구체적의 threejs-skills(메시지 12개)와 awesome-gamedev(12개), 신전 · 구체적의 threejs-cinematic(8개)입니다. 끝난 2회는 한 회에 $57–78 · 4.7–5.7시간이 들어, 기본 상한(240분 · $60)이었다면 둘 다 시간 상한에 걸렸을 것입니다. 상한에 걸린 실행은 이어 가지 못하므로 `--timeout 480 --budget 100`을 붙입니다. 끝난 2회를 비교한 뒤에 돌릴지 정합니다.
   - **볼 것**: 같은 조합의 기본 실행보다 나은지, 단계 프롬프트보다 나은지, 뒤쪽 단계가 앞에서 만든 것을 망가뜨리지 않는지입니다.
   - **그다음**: 결과를 보고 다른 프롬프트와 GPT 모델로 넓힐지 정합니다. Codex에서도 다섯 묶음 모두 돌릴 수 있습니다(`--preset fss-pilot --models gpt-6.1-terra`).

   ```sh
   npm run bench -- --preset fss-pilot --dry-run
   npm run bench -- --prompt game-runner-full --variants threejs-skills,awesome-gamedev --modes fss --timeout 480 --budget 100 --concurrency 1
   npm run bench -- --prompt scene-temple-full --variants threejs-cinematic --modes fss --timeout 480 --budget 100 --concurrency 1
   ```

웹 페이지의 Opus `max`와 taste-skill 웹사이트 실행은 한 번에 1시간 안팎이 걸립니다. 5시간 한도가 막 풀린 시점에 단독으로 돌립니다.

## 슬라이드 벤치마크 계획 (2026-12-23)

분야 4개(교육 자료 · 실적 발표 · 제안서 · 트렌드 리포트)마다 간단 요청과 구체적 요청을 하나씩 두어, 프롬프트 8개를 같은 스킬 · 모델 · effort로 비교합니다. 용어는 [GLOSSARY.md](GLOSSARY.md)의 "슬라이드"에 있습니다. 84회를 모두 돌렸으므로 프롬프트를 바꾸려면 새 ID를 씁니다.

### 프롬프트

| 분야 | 간단 요청 | 구체적 요청 | 주제 |
|---|---|---|---|
| 교육 자료 | [slides-lesson-brief](prompts/slides-lesson-brief.md) | [slides-lesson-full](prompts/slides-lesson-full.md) | 중학교 2학년 과학 "광합성" 45분 수업 |
| 실적 발표 | [slides-earnings-brief](prompts/slides-earnings-brief.md) | [slides-earnings-full](prompts/slides-earnings-full.md) | 한끼배달 2026년 하반기 실적 타운홀 |
| 제안서 | [slides-proposal-brief](prompts/slides-proposal-brief.md) | [slides-proposal-full](prompts/slides-proposal-full.md) | 한끼배달 비즈니스(사내 식대)를 IT 기업 인사팀에 제안 |
| 트렌드 리포트 | [slides-trend-brief](prompts/slides-trend-brief.md) | [slides-trend-full](prompts/slides-trend-full.md) | 2026년 음식 배달 · 퀵커머스 트렌드 |

- **같은 요구사항**: 여덟 프롬프트 모두 같은 문장을 씁니다. 16:9, 표지 포함 7장 내외, 마무리 인사 장 없음, 알맞은 차트 · 표 · 도식, 장 안에서 차례로 나타나는 애니메이션, 장마다 발표자 노트, 방향키 이동과 장 번호, 바로 열리는 HTML입니다.
- **간단 요청**: 목표와 다룰 내용 3–5줄만 줍니다. 가상 회사의 숫자는 지어내도 되지만 장끼리 맞아야 합니다. 트렌드는 실제 시장을 다루므로 출처 없는 숫자를 쓰지 않아야 합니다(실행 중 WebSearch를 쓸 수 있음).
- **구체적 요청**: 7장에 다 담기 어려운 원고를 줍니다. 목표와 상관없는 공지 · 연혁 · 사내 소식 같은 내용을 일부러 섞었습니다.
- **파일**: 요구 항목은 `checks/slides-*.json`, 정답 자료는 [fixtures/README.md](fixtures/README.md)의 `### slides-*`입니다. 정답 자료에는 구체적 요청의 "꼭 담을 것 · 담으면 좋은 것 · 덜어도 되는 것"과 간단 요청에서 볼 점을 적었습니다. 모델은 보지 못하고 judge만 봅니다.

### 스킬 (2026-12-23 확정)

별 수와 최근 푸시는 2026-12-23 GitHub API 기준입니다.

| 변형 | 스킬 | 별 | 최근 푸시 | 라이선스 | 설치 |
|---|---|---|---|---|---|
| 기준선 | 없음 | – | – | – | – |
| `auto-slides` | 아래 세 스킬과 기존 5종을 모두 설치하고 모델이 고름 | – | – | – | – |
| frontend-slides | [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides) | 35.0k | 2026-06-23 | MIT | 플러그인 |
| huashu-design | [alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) | 32.7k | 2026-12-22 | MIT | 루트 `SKILL.md` |
| html-ppt | [lewislulu/html-ppt-skill](https://github.com/lewislulu/html-ppt-skill) | 9.5k | 2026-09-14 | MIT | 루트 `SKILL.md` |
| visual-explainer-slides | visual-explainer `generate-slides` | (고정됨) | – | MIT | 이미 설치 |

- 1차는 HTML로 내는 스킬만 비교합니다. 기존 `auto`에 슬라이드 스킬을 더하면 지난 실행의 조건이 바뀌므로 `auto-slides`를 따로 둡니다.
- AGPL-3.0인 [guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill)(31.7k)과 [dashi-ppt-skill](https://github.com/chuspeeism/dashi-ppt-skill)(12.0k)은 뺍니다. 결과 폴더가 MIT 저장소에 공개되는데, 스킬 템플릿이 결과물에 복사되면 AGPL 조건이 따라올 수 있습니다.
- 나중에 별도 프롬프트 ID로 볼 후보: 빌드가 필요한 [Slidev 공식 스킬](https://github.com/slidevjs/slidev/tree/main/skills/slidev) · [revealjs-skill](https://github.com/ryanbbrown/revealjs-skill) · [open-slide](https://github.com/open-slide/open-slide), PPTX로 내는 [anthropics `pptx`](https://github.com/anthropics/skills/tree/main/skills/pptx) · [ppt-master](https://github.com/hugohe3/ppt-master). PPTX는 이미지로 바꾸는 단계가 더 필요합니다.

### 실행 매트릭스 (2026-12-23 확정)

| 단계 | 조합 | 회수 | 예상 비용 |
|---|---|---|---|
| 1. 파일럿 | 변형 6개 × `slides-lesson-brief` · `slides-earnings-full` × Opus `high` | 12 | $25–45 |
| 2. 상위 스킬 | 기준선 + 파일럿 상위 스킬 3개 × 나머지 프롬프트 6개 × Opus `high` | 24 | $50–85 |
| 3. 모델 · effort | 기준선 + 상위 스킬 2개 × Sonnet `high` · Haiku `high` · Opus `low` · Opus `medium` × 분야마다 프롬프트 1개 | 48 | $40–70 |
| 평가 | 위 84회를 3번씩 채점, 3단계 뒤 기준 예시를 넣고 한 번 더. 시험 채점 포함 | 84 | $50–60 |

- 합계는 84회, 약 $135–230입니다. 2단계에 남길 스킬 3개는 파일럿 평가로, 3단계의 2개는 2단계 평가로 정합니다. 변형 6개 모두를 2단계까지 돌리는 안(96회, 약 $160–275)은 버렸습니다.
- 비용은 이 저장소의 지난 실행으로 어림했습니다. Opus `high` 한 번에 $2–3.5, Sonnet $0.6, Haiku $0.2, Opus `low` · `medium` $1 안팎입니다. 템플릿을 많이 복사하는 스킬은 더 들 수 있습니다. judge는 지난 75회 평균이 $0.21이었습니다. 슬라이드는 3번 채점해 실행당 $0.28–0.32였습니다(파일럿 12회 $3.63).

### 평가 기준표 (구조 2026-12-23, 가중치 · 장 수 규칙 2026-12-24 확정)

기준표는 judge가 실행마다 점수를 매길 때 쓰는 기준과 가중치입니다([GLOSSARY.md](GLOSSARY.md)). 2026-12-23에 구조를 정했습니다.

- 분야마다 기준표를 하나씩, 4개(교육 · 실적 · 제안서 · 트렌드) 둡니다. 갤러리 사이드바 묶음도 4개 늘어납니다.
- 네 기준표가 아래 기준 6개를 같은 이름으로 써서 분야끼리도 같은 축으로 비교합니다. 가중치와 핵심 기준만 다릅니다.
- 간단 요청과 구체적 요청은 같은 분야의 기준표 하나로 채점하고, "내용"의 확인 사항만 나눕니다.
- 아래 가중치는 파일럿 12회를 시험 채점해 본 뒤 초안 그대로 확정했습니다.

| 기준 | 보는 것 |
|---|---|
| 내용 | 간단 요청: 목표에 맞는 내용을 알맞게 채웠고, 틀린 사실이나 서로 안 맞는 숫자가 없다. 구체적 요청: 핵심을 빠짐없이 담았고, 숫자가 원고와 같고, 덜어낼 것을 덜어냈다 |
| 구성과 흐름 | 장 순서가 목표로 이어지고, 한 장에 한 메시지이며, 마무리 인사 장이 없다. 장 수는 간단 요청이면 5–9장까지 괜찮고, 구체적 요청이면 장 수만으로 깎지 않는다 |
| 시각화 | 자료에 맞는 차트 · 표 · 도식을 골랐고, 한눈에 읽힌다 |
| 시각 완성도 | 글자 크기와 위계, 여백, 정렬, 색과 스타일이 고르고 보기 좋다 |
| 발표 기능 · 애니메이션 | 방향키 이동, 장 번호, 발표자 노트가 있고, 차례로 나타나는 애니메이션이 이해를 돕되 지나치지 않다 |
| 기술 완성도 (자동) | 잘린 글자, 넘침, JS 오류가 없다 (check가 잼) |

| 기준 | 교육 자료 | 실적 발표 | 제안서 | 트렌드 리포트 |
|---|---|---|---|---|
| 내용 | 20 | 25 | 20 | **30** |
| 구성과 흐름 | **25** | 15 | **25** | 15 |
| 시각화 | 15 | **25** | 15 | 20 |
| 시각 완성도 | 15 | 15 | 20 | 15 |
| 발표 기능 · 애니메이션 | 15 | 10 | 10 | 10 |
| 기술 완성도 | 10 | 10 | 10 | 10 |

굵은 칸이 분야별 핵심 기준입니다. 교육은 이해 순서, 실적은 숫자를 보여 주는 방식, 제안서는 설득 순서, 트렌드는 근거를 가장 중요하게 봅니다.

실행마다 3번 채점해 기준별 중앙값을 씁니다. 기준 예시는 쓰지 않습니다([ADR 0012](docs/adr/0012-slides-judged-without-anchors.md)).

### 하네스 (2026-12-23 완료)

슬라이드를 장 단위로 찍고 재고 채점하는 준비는 끝났습니다. 바뀐 내용은 [notes/history.md](notes/history.md)의 "2026-12-23 · 하네스 · 슬라이드 넘김 측정과 슬라이드 스킬 3종"에 있습니다. 프리셋은 파일럿이 `slides-pilot`, 2단계가 `slides`, 3단계가 `slides-models`입니다.

### 파일럿 결과 (2026-12-24 정식 평가)

실행마다 3번 채점한 기준별 중앙값입니다(`eval.json`의 `samples`에 세 번의 점수와 근거가 있습니다). 시험 채점 결과는 git 밖인 `work/slides-trial*/`에 있습니다.

| 변형 | 교육 · 간단 | 실적 · 구체적 | 평균 | 시험 채점 평균 | 실행 비용(2회) |
|---|---|---|---|---|---|
| 기준선 | 97.5 | 96 | 96.75 | 97.6 | $4.00 |
| visual-explainer-slides | 98.5 | 95 | 96.75 | 96.4 | $5.69 |
| huashu-design | 97.5 | 92 | 94.75 | 96.0 | $5.22 |
| frontend-slides | 94 | 95 | 94.5 | 93.8 | $5.00 |
| html-ppt | 98.5 | 88.5 | 93.5 | 94.4 | $6.25 |
| auto-slides | 98.5 | 87 | 92.75 | 92.8 | $4.59 |

- 3번 채점해도 종합이 서로 다른 실행이 12개 가운데 7개였습니다(가장 큰 폭 2.5점). 중앙값은 기준마다 따로 고르므로, 종합이 세 번의 종합과 다를 수 있습니다(frontend-slides 실적: 94 · 92.5 · 95 → 95).
- visual-explainer-slides는 시험 채점과 정식 평가 모두 스킬 가운데 1위입니다. huashu-design · frontend-slides · html-ppt는 1.25점 안에 있어 순위가 채점마다 바뀌었습니다.
- html-ppt는 교육 98.5, 실적 88.5로 차이가 가장 큽니다. 실적에서 덜어도 되는 것(한끼데이 · 사옥 이사)을 남겼고 흐름 점수가 낮았습니다.
- 교육 · 간단은 94–98.5에 몰렸고 시각 완성도는 12개 모두 4.5입니다.
- auto-slides는 교육에서 visual-explainer `generate-slides`를 골랐고, 실적에서는 스킬을 쓰지 않았습니다. 새 슬라이드 스킬 3종은 한 번도 고르지 않았습니다.

2단계에 남길 스킬은 점수 순서대로 visual-explainer-slides · huashu-design · frontend-slides입니다(2026-12-24 승인). html-ppt는 frontend-slides보다 1점 낮았는데, 이 차이는 흔들림 폭 안입니다. 그래서 두 프롬프트 모두 94점 이상이었다는 점과 실행 비용이 더 낮다는 점으로 frontend-slides를 골랐습니다.

### 2단계 결과 (2026-12-24)

Opus `high`, 실행마다 3번 채점한 기준별 중앙값입니다. 교육 · 간단과 실적 · 구체적은 파일럿 점수입니다. frontend-slides 트렌드 · 구체적은 캡처 버그를 고친 뒤 다시 채점했습니다(78.5 → 88.5, [notes/history.md](notes/history.md)의 "덱 캡처 대기 시간 · 페이지 격리 · 대표 파일 동점"). frontend-slides 제안서 · 구체적은 화면 읽기용 글자를 잘린 글자로 세던 검사를 고친 뒤 다시 채점했습니다(90.5 → 89, "덱 검사: 숨은 글자와 마지막 장 반복").

| 프롬프트 | 기준선 | visual-explainer-slides | huashu-design | frontend-slides |
|---|---|---|---|---|
| 교육 · 간단 | 97.5 | **98.5** | 97.5 | 94 |
| 교육 · 구체적 | **90** | 85.5 | 88 | 81 |
| 실적 · 간단 | **98.5** | 96 | 96 | **98.5** |
| 실적 · 구체적 | **96** | 95 | 92 | 95 |
| 제안서 · 간단 | **98** | **98** | 97 | **98** |
| 제안서 · 구체적 | 90 | 90.5 | **94** | 89 |
| 트렌드 · 간단 | 89.5 | 91 | 89.5 | **95.5** |
| 트렌드 · 구체적 | 87.5 | 85 | **91** | 88.5 |
| **평균** | **93.4** | 92.4 | 93.1 | 92.4 |
| 간단 4개 평균 | 95.9 | 95.9 | 95.0 | **96.5** |
| 구체적 4개 평균 | 90.9 | 89.0 | **91.25** | 88.4 |
| 가장 낮은 점수 | **87.5** | 85 | 88 | 81 |
| 실행 비용 · 시간 (8회 평균) | **$1.91 · 7.6분** | $3.00 · 12.1분 | $3.15 · 12.2분 | $2.70 · 10.7분 |

- 8개 평균은 기준선이 가장 높고, 스킬 셋은 0.7점 안에 있습니다. 한 실행의 세 번 채점이 최대 2.5점까지 갈리므로 스킬끼리의 순위는 흔들림 폭 안입니다.
- huashu-design은 구체적 요청 평균이 가장 높고(제안서 94, 트렌드 91), 가장 낮은 점수도 스킬 가운데 가장 높습니다. frontend-slides는 간단 요청 평균이 가장 높지만(트렌드 · 간단 95.5) 교육 · 구체적이 81로 가장 낮습니다. visual-explainer-slides는 두 쪽 모두 중간입니다.
- 구체적 요청은 네 변형 모두 "덜어도 되는 것"을 남겨 내용 점수가 3–4였습니다. 교육 · 구체적은 네 덱 모두 반 헬몬트 실험 · 녹말 이동 · 준비물 가운데 여럿을 남겼습니다.

3단계(2026-12-24 승인): 평균 순서대로 huashu-design · frontend-slides를 남깁니다. frontend-slides와 visual-explainer-slides의 차이(승인 때 0.2점, 3단계 뒤 다시 채점해 0점)는 흔들림 폭 안이지만, frontend-slides가 간단 · 구체적에서 강약이 뚜렷해 약한 모델에서 차이가 드러나는지 보기 좋고 실행 비용도 낮습니다. 프롬프트는 분야마다 하나씩 간단 둘 · 구체적 둘로 고릅니다: 교육 · 간단과 실적 · 구체적(파일럿에서 변형 6개 모두의 Opus `high` 점수가 있음), 제안서 · 간단, 트렌드 · 구체적.

### 3단계 결과 (2026-12-24)

프롬프트 4개(교육 · 간단, 실적 · 구체적, 제안서 · 간단, 트렌드 · 구체적)의 평균입니다. Opus `high` 줄은 파일럿 · 2단계의 같은 프롬프트 점수입니다. 48회 모두 성공했고 실행 비용은 $42.97, 채점은 $16.72(재채점 3회 $1.06 포함)입니다. 2026-12-28에 발표자 노트 검사를 고치고 7회를 다시 채점해 Haiku · Sonnet · Opus `low` 줄이 바뀌었습니다([notes/history.md](notes/history.md)의 "슬라이드 검사: 되돌아오는 장과 놓친 발표자 노트").

| 모델 · effort | 기준선 | huashu-design | frontend-slides | 실행 비용 · 시간 (기준선) | 스스로 화면을 찍어 본 실행 |
|---|---|---|---|---|---|
| Haiku `high` | 84.4 | 87.8 | **87.9** | $0.04 · 3.5분 | 9/12 |
| Sonnet `high` | 93.5 | 91.3 | **93.6** | $1.25 · 8.3분 | 12/12 |
| Opus `low` | **89.9** | 88.1 | 88.0 | $0.36 · 1.4분 | 0/12 |
| Opus `medium` | 91.3 | **93.1** | 91.8 | $0.79 · 3.2분 | 10/12 |
| Opus `high` | **94.8** | 94.4 | 93.9 | $1.81 · 7.6분 | 12/12 |

- 기준선의 점수 순서는 Opus `high` > Sonnet `high` > Opus `medium` > Opus `low` > Haiku `high`입니다. Sonnet `high`(93.5)는 Opus `medium`(91.3)보다 높지만 비용이 1.6배입니다.
- 스킬은 약한 모델에서 더 도움이 됐습니다. Haiku는 두 스킬 모두 기준선보다 3.4–3.5점 높았고, Opus `high`는 두 스킬 모두 기준선보다 0.4–0.9점 낮았습니다. Opus `low`도 두 스킬이 1.8–1.9점 낮은데, 채점마다 흔들리는 폭 안입니다.
- Opus `low`는 12회 모두 2–6턴 만에 끝냈고 자기 결과를 한 번도 찍어 보지 않았습니다. 기준 가운데 시각 완성도가 3.7로 가장 낮습니다(다른 칸은 4.0–4.5).
- huashu-design은 Haiku · Opus `low`에서 스킬의 참고 파일을 하나도 읽지 않았습니다(`SKILL.md` 본문만 씀). frontend-slides는 모든 칸에서 1–4개를 읽었습니다.
- 같은 실행을 3번 채점한 종합의 차이는 Opus `high`가 평균 1.6점(최대 3)이고, 다른 칸은 2.1–2.9점(최대 9, Sonnet huashu-design 트렌드 · 구체적 86.5 · 94 · 85)입니다. 낮은 칸끼리 2점 안쪽 차이는 순위로 읽지 않습니다.
- 이 표에서 가장 낮은 점수는 81.5점이고, Haiku의 세 실행입니다(기준선 실적 · 구체적, 기준선과 huashu-design 트렌드 · 구체적). Haiku 기준선 트렌드 · 구체적은 처음 68점이었는데, 마지막 장이 비었다 채워지기를 되풀이하는 덱을 넘김 도구가 60단계까지 따라가 빈 표를 마지막 모습으로 보낸 탓이었습니다. 고친 뒤 81.5점입니다([notes/history.md](notes/history.md)의 "덱 검사: 숨은 글자와 마지막 장 반복").

### 순서와 확인받을 지점

1. ~~기준표 구조와 실행 규모 확인~~ (2026-12-23 확정)
2. ~~하네스 변경과 기준표 초안~~ (2026-12-23 완료, `--preset slides-pilot --dry-run`으로 12개 확인)
3. ~~파일럿 12회 → 시험 채점 → 측정 확인 → 장 수 · 가중치 · 고객센터 차트 → 기준 예시 시기와 3번 채점~~ (2026-12-24 승인)
4. ~~기준표 확정(`draft` 삭제, `samples: 3`) → `npm run update`로 파일럿 정식 평가~~ (2026-12-24) → ~~상위 스킬 3개~~ (2026-12-24 승인)
5. ~~2단계(`slides` 프리셋 24회) → `npm run update`~~ (2026-12-24) → ~~상위 스킬 2개 · 분야별 프롬프트~~ (2026-12-24 승인) → ~~3단계(`slides-models` 프리셋 48회) → `npm run update`~~ (2026-12-24)
6. ~~기준 예시: 분야마다 높은 쪽 · 낮은 쪽을 골라 승인 → 기준 예시를 넣은 채점과 뺀 채점의 흔들림 · 점수 폭 비교 → 계속 쓸지 정하기~~ (2026-12-28, 쓰지 않기로 해 지금 점수가 마지막 평가)
7. `notes/slides-*.md`, RESULTS의 관찰, README(네 언어)의 결과 요약과 스킬 목록을 고칩니다.

## 게임 · 애니메이션 장면 벤치마크 계획 (2026-12-25 승인)

three.js로 만든 게임과 애니메이션 장면을 스킬끼리 비교합니다. 용어는 [GLOSSARY.md](GLOSSARY.md)의 "프롬프트"와 "게임 · 애니메이션 장면"에 있습니다. 갤러리에는 매체 페이지 두 개를 더합니다. 게임은 `docs/games/`, 애니메이션 장면은 `docs/scenes/`입니다([ADR 0004](docs/adr/0004-gallery-medium-pages.md)). 영상 매체([ADR 0005](docs/adr/0005-videos-in-ai-play-repo-releases.md))와는 따로입니다. 영상은 렌더한 파일을 비교하고, 애니메이션 장면은 브라우저에서 실시간으로 도는 페이지를 비교합니다.

### 프롬프트

| 카테고리 | 간단 요청 | 구체적 요청 | 장르 · 주제 |
|---|---|---|---|
| 게임 | `game-runner-brief` | `game-runner-full` | 러너 · 판타지 "달빛 숲의 여우 정령" |
| 게임 | `game-shooter-brief` | `game-shooter-full` | 탑다운 슈터 · SF "궤도 정거장 방어" |
| 게임 | `game-siege-brief` | `game-siege-full` | 물리 퍼즐 · 중세 "투석기 공성전" |
| 애니메이션 장면 | `scene-dragon-brief` | `scene-dragon-full` | 판타지 "잠든 용의 산" |
| 애니메이션 장면 | `scene-chilseok-brief` | `scene-chilseok-full` | 고전 설화 "칠석의 오작교" |
| 애니메이션 장면 | `scene-temple-brief` | `scene-temple-full` | 연출 기법 "고대 신전 원테이크" |
| 장면 · 장르 폭 | `scene-neon-brief` | `scene-neon-full` | SF 누아르 "비 내리는 네온 골목" |
| 장면 · 장르 폭 | `scene-earbuds-brief` | `scene-earbuds-full` | 제품 광고 "결 버즈 2" 이어폰 론칭 필름 |
| 장면 · 장르 폭 | `scene-penguin-brief` | `scene-penguin-full` | 카툰 코미디 "꼬마 펭귄의 생선 대작전" |
| 장면 · 장르 폭 | `scene-abstract-brief` | `scene-abstract-full` | 추상 모션 그래픽 "형태의 리듬" |

- **장르 폭**: 앞의 세 장면은 모두 자연 · 신화 배경의 이야기 장면입니다. 아래 네 장면은 전혀 다른 장르도 소화하는지 봅니다(2026-12-25 추가). 배경(도시 · 스튜디오), 그리는 방식(네온 반사 · 제품 재질 · 클레이 카툰 · 추상 도형), 이야기 여부(개그 타이밍 · 이야기 없음)가 서로 다릅니다. 호러는 화면 대부분이 어두워 사진으로 평가하기 어려워 뺐습니다. 이어폰 광고의 회사 "소리결"과 제품 "결 버즈 2", 네온 골목의 간판 상호는 지어낸 이름입니다.
- **같은 요구사항**: 카테고리마다 모든 프롬프트가 같은 문장을 씁니다.
  - 두 카테고리 공통: three.js를 씁니다. 정적 웹 서버로 열면 바로 돌아가야 하고, 빌드했다면 상대 경로로 빌드한 결과까지 남깁니다. 라이브러리와 에셋은 버전을 고정한 CDN이나 npm으로 불러옵니다. 결과물은 node_modules를 빼고 5MB 이하로 요청하고, 외부 에셋의 출처와 라이선스는 마지막 답변에 적게 합니다. 서버나 로그인은 쓰지 않습니다. 화면 글자는 한국어입니다.
  - 게임: 키보드와 마우스로 조작하고, 한 판이 1–3분입니다. 시작 화면, 점수, 게임 오버, 다시 시작이 있어야 합니다.
  - 애니메이션 장면: 20초 길이의 16:9 장면입니다. 클릭 없이 재생되고 20초 뒤 처음부터 반복합니다. 소리는 없어도 됩니다.
- **구체적 요청**: 실제 제작 문서처럼 썼습니다.
  - 게임은 게임 디자인 문서 형식입니다. 조작 표와 게임 필 수치, 규칙 · 적 · 웨이브 · 스테이지 표, 헥스 색 팔레트, 성능 예산, 완료 기준이 들어갑니다. 수치는 바꿔도 되지만, 바꾸면 이유를 답변에 적게 합니다.
  - 장면은 연출 콘티 형식입니다. 컬러 스크립트, 색온도를 적은 조명 설계, 숏 리스트(시간 · 숏 크기 · 렌즈 · 카메라 움직임 · 전환), 숏 경계를 ±0.1초로 맞추는 완료 기준이 들어갑니다. 장르 폭 장면은 장르에 맞게 재질 표와 문구 시각(광고), 애니메이션 원칙과 개그 시각(코미디), BPM 120 박자표(추상)를 더했습니다.
  - 장면의 숏 경계는 시간별 화면을 찍는 시각(2 · 7 · 9 · 11 · 13 · 15 · 17 · 19초)에 두지 않고, 숏마다 그 시각이 하나 이상 들어가게 짰습니다.
- **파일**: `prompts/<ID>.md` 20개(게임 6 · 장면 14)입니다. 승인된 초안을 그대로 옮겼습니다.
- **요구 항목**: 게임은 HUD 글자로 잽니다(`checks/game-*.json`). 공통 요구사항에 있는 시작 화면 · 점수 · 게임 오버 · 다시 시작이 기본입니다. 구체적 요청이면 그 사양에 나온 일시정지 · 목숨 · 콤보 · 웨이브 · 강화 같은 낱말을 더합니다. 프롬프트가 요구하지 않은 낱말은 넣지 않습니다. 장면에는 요구 항목을 두지 않습니다.

### 스킬 (2026-12-25 확정)

별 수와 최근 푸시는 2026-12-24 GitHub API 기준입니다([조사 기록](notes/research/2026-12-24-threejs-game-scene-skills.md)). 커밋은 `bench.config.json`에 고정했습니다. 다섯 스킬은 스킬이 모두 140개라, 이 저장소의 세션에는 등록하지 않고 벤치마크 실행에만 씁니다(`benchOnly`).

| 변형 | 스킬 | 별 | 최근 푸시 | 라이선스 | 부르는 방법 | 게임 | 장면 |
|---|---|---|---|---|---|---|---|
| 기준선 | 없음 | – | – | – | – | ✓ | ✓ |
| `threejs-skills` | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | 5.6k | 2026-12-23 | MIT | 부르지 않음(요청에 맞는 스킬이 저절로 불림) | ✓ | ✓ |
| `threejs-graphics` | [scottstts/Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills) | 1.2k | 2026-12-04 | MIT | `/threejs-skill-router` | ✓ | ✓ |
| `threejs-game-skills` | [majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills) | 4.0k | 2026-12-10 | MIT | `/threejs-game-director`, API 키 없이 | ✓ | – |
| `awesome-gamedev` | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | 17.8k | 2026-12-20 | Apache-2.0 | `/game-loop`, 라우터까지 전체 설치 | ✓ | – |
| `threejs-cinematic` | [michaelheina/threejs-cinematic-skill-for-agents](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) | 420 | 2026-12-10 | MIT | `/threejs-cinematic-scenes` | – | ✓ |

- `auto` 변형은 두지 않습니다.
- `threejs-skills`만 진입 스킬 없이 원문을 보냅니다. 다른 변형과 방식이 다르므로 HOW-IT-WORKS에 적습니다.
- API 키가 드는 기능은 쓰지 않습니다(`threejs-game-skills`의 Tripo · Gemini · ElevenLabs).
- 조사했지만 뺀 것:
  - [PlayableIntelligence/game-creator](https://github.com/PlayableIntelligence/game-creator): 배포 단계가 "아무것도 올리지 말 것"과 맞지 않고, 라이선스가 없습니다.
  - OpenAI develop-web-game: 2026-04-23 저장소에서 지워졌습니다.
  - lhlGitHub/threejs-architecture-effects, freshtechbro/claudedesignskills(2025-11 이후 멈춤).
  - GSAP · Remotion: 2D 모션과 영상 파일은 다른 프롬프트 ID나 영상 매체에서 봅니다.
  - 별이 적은 새 스킬.

### 실행 매트릭스

| 단계 | 조합 | 회수 | 예상 비용 |
|---|---|---|---|
| 1. 파일럿 | 게임: 변형 5개 × `game-runner-brief` · `game-shooter-full`<br>장면: 변형 4개 × `scene-dragon-brief` · `scene-temple-full`<br>Opus `high` | 18 | $56–140 |
| 2. 상위 스킬 | 게임: 기준선 · `threejs-graphics` · `awesome-gamedev` × 나머지 4개(`game-runner-full` · `game-shooter-brief` · `game-siege-brief` · `game-siege-full`)<br>장면: 기준선 · `threejs-graphics` · `threejs-cinematic` × 나머지 4개(`scene-dragon-full` · `scene-chilseok-brief` · `scene-chilseok-full` · `scene-temple-brief`)<br>Opus `high` | 24 | $72–180 |
| 2. 장르 폭 | 장면 변형 4개 모두 × 장르 폭 간단 요청 4개 × Opus `high` | 16 | $32–80 |
| 3. 5.6 모델 | 게임: `threejs-graphics` · `threejs-game-skills` · `awesome-gamedev` × 게임 프롬프트 6개(18회)<br>장면: 파일럿과 2단계에서 돌린 조합 그대로(36회)<br>Opus 5.6 `max`(할 일 7번) | 54 (21회 끝남) | $1,800–3,200 |

- 장르 폭은 상위 2개로 줄이지 않고 장면 변형 4개를 모두 돌립니다. 판타지 위주인 파일럿에서 밀린 스킬이 다른 장르에서 강한지 보기 위해서입니다. 장르 해석은 간단 요청에서 드러나고, 사양 따르기는 기존 구체적 요청 3개가 보므로, 장르 폭의 구체적 요청 4개는 이 16회 결과를 보고 돌릴지 정합니다.
- 2단계는 모두 40회입니다. 위 표의 비용은 파일럿 전의 어림이고, 실제로는 끝난 39회에 $219.35가 들었습니다(상한에 걸린 두 번의 비용은 기록되지 않음).

- 실행 한 번의 시간 상한은 60분, 비용 상한은 $50이고, effort `max`인 3단계에는 상한이 없습니다. 프리셋은 파일럿이 `game-pilot` · `scene-pilot`, 2단계가 `games`(12회) · `scenes`(12회) · `scenes-genres`(16회), 3단계가 `games-max`(18회) · `scenes-max`(36회)입니다.
- 처음에 생각한 Sonnet · Haiku · Opus `low` · `medium`을 볼지는 아직 정하지 않았습니다.
- 파일럿에서 게임은 한 번에 $2.84–8.88, 장면은 $7.42–12.36이 들었습니다. 구독 한도 안에서 도는 실행이라 실제로 결제되는 돈은 아닙니다.
- 반복 실행은 하지 않습니다. 하게 되면 조건당 2개 상한을 따릅니다.

### 찍기 · 재기 (2026-12-25 확정, 채점은 2026-12-27에 그만둠)

- 두 매체는 채점하지 않습니다([ADR 0009](docs/adr/0009-games-and-scenes-are-not-scored.md)). 품질은 토너먼트에서 사람이 고릅니다.
- 데스크톱만 찍습니다. 게임은 1440×900, 장면은 16:9인 1440×810입니다. 휴대폰 폭은 찍지 않습니다.
- 하네스가 페이지 시계를 정해 찍습니다([ADR 0007](docs/adr/0007-game-scene-harness-controlled-capture.md)). 화면은 녹화하지 않습니다.
  - 애니메이션 장면: 2 · 7 · 9 · 11 · 13 · 15 · 17 · 19초의 8장을 4×2 JPEG 한 장으로 합칩니다. 영상 매체의 시간별 화면과 같은 합치기 코드를 씁니다. 반복 확인용으로 22초와 27초에 한 장씩 더 찍어 2초 · 7초 화면과 비교하고, 이 두 장은 합친 그림에 넣지 않습니다.
  - 게임: 모든 실행에 같은 입력 순서를 넣으며 찍은 화면을 JPEG 한 장으로 합칩니다.
- check가 잽니다.
  - 공통: fps(실제 시간으로 따로 잼), 화면끼리의 차이로 본 움직임, 콘솔 오류, 빈 캔버스.
  - 게임: 요구 항목.
  - 장면: 클릭 없이 재생되는지(시간별 화면이 서로 다른지), 반복하는지(22초 · 27초 화면이 2초 · 7초 화면과 비슷한지).
- 테스트 훅을 요구하지 않고, 페이지가 내놓은 훅도 쓰지 않습니다. 재미와 조작감은 토너먼트에서 사람이 고릅니다.
- 공개본([ADR 0006](docs/adr/0006-game-scene-public-copy.md)): 찍고 재는 것은 전체 결과물로 합니다. 그 뒤 페이지가 불러오는 파일과 소스 코드만 `docs/results/`에 남기고, 나머지는 git 밖 `work/full/`로 옮깁니다(`npm run public`). 옮긴 뒤 다시 열어 빠진 파일(404)이 없는지 확인합니다. 공개본이 20MB를 넘으면 사용자에게 알립니다.
- 갤러리 카드에는 대표 화면을 보이고, 누르면 실제 페이지를 엽니다. 장면의 대표 화면은 영상처럼 시간별 화면의 5번째 장(13초)이고, 그 장이 숏 사이의 암전이라 비어 있으면 다음 장입니다. 게임은 입력 순서의 세 번째 화면("→ 두 번")입니다.

### 2단계 뒤에 정할 것 (2026-12-27)

2단계 40회 가운데 39회가 끝나 모두 갤러리에 있습니다. 빠진 하나는 용 · 구체적의 threejs-cinematic으로, 60분 상한에 두 번 걸렸습니다. 관찰은 [RESULTS.md](RESULTS.md#현재까지-관찰), 경과는 [notes/history.md](notes/history.md)에 있습니다. 3단계는 Opus 5.6 · effort `max` 54회이고, 21회가 끝났습니다. 먼저 돌릴 범위는 2026-12-29에 정했고, 나머지는 그 뒤에 사용자가 정합니다(할 일 7번). 그 밖에 정할 것은 둘입니다.

1. **장르 폭의 구체적 요청**: 돌릴지 정합니다. 변형 세 개로 12회, 구체적 요청의 장면 한 번이 평균 약 $10.5라 $125쯤이고 주간 한도의 4분의 1이 넘습니다.
2. **요구 항목 "게임 오버 화면"과 "승리 화면"**: 지금은 낱말로 찾습니다. 결과 화면의 문구가 다르면 놓칩니다(러너의 "숲길이 어두워졌어요", Opus 5.6 러너의 "달빛이 다해 여우불이 달로 돌아갑니다", Opus 5.6 드론 슈터의 "반응로를 지켰습니다"와 "작동 정지"). 그때마다 그 프롬프트의 목록에 낱말을 더해 왔습니다. 러너에 더한 낱말은 슈터와 공성전 목록에 없고, 남은 5.6 게임 14회 가운데 10회가 그 목록을 씁니다. 게임 도중의 문구에 맞기도 합니다(러너 · 간단의 awesome-gamedev는 "꼬리불이 꺼졌어요!"로 통과했고, 진짜 결과 화면은 "빛이 흩어졌습니다"입니다). 정하기 전까지는 빠진 항목이 나올 때마다 실제 화면을 열어 확인하고 낱말을 더합니다. 낱말로 풀 수 없는 경우도 나왔습니다. 러너 · 구체적의 Opus 5.6 threejs-game-skills는 목숨을 글자 없이 여우 얼굴 그림 세 개로 보여 줘서, 화면에 있는데도 11/12입니다. 이 한 건은 판정을 고치지 않고 그대로 두었습니다. 그 밖의 판정은 화면과 맞습니다. 그림으로만 보여 주는 항목을 어떻게 볼지도 함께 정합니다. "점수와 다시 시작이 한 화면에 있는지"로 바꿀지 정합니다.

실행을 이어 갈 때 지킬 것입니다.

- **한도**: 환산 1달러에 5시간 한도의 약 1.4–1.75%포인트, 주간 한도의 약 0.2%포인트를 씁니다(낮은 쪽은 2026-12-28에 다시 잰 값). 구체적 요청의 장면 한 번은 약 20%와 2.5%입니다. 명령은 남은 한도를 보지 않고 시작합니다. 한도에 걸린 실행은 같은 명령으로 이어 가지만, 이어 갈 때 앞 대화를 다시 읽는 비용이 들고 다른 실행과 조건이 조금 달라집니다. 남은 한도가 한 실행분보다 적으면 초기화된 뒤에 시작합니다.
- **시간 상한**(effort `max`에는 없음): 상한(60분)에 걸리면 상한을 늘리지 않고 같은 조건으로 한 번 더 돌립니다. 두 번 걸리면 더 돌리지 않습니다. 용 · 구체적의 threejs-cinematic은 결과가 없어서 `--preset scenes`를 다시 돌리면 또 시작되니 돌리지 않습니다. 걸린 것은 git 밖 `work/timeout-runs/`에 두고 갤러리에 올리지 않습니다.
- **측정**: `npm run update`는 벤치마크 실행이 없고 3D 페이지를 띄운 브라우저 탭도 없을 때 돌립니다. 같은 내장 GPU를 쓰면 fps가 낮게 나옵니다([ADR 0007](docs/adr/0007-game-scene-harness-controlled-capture.md)).
- **그대로 두는 것**: 사원 콘티의 돌리 줌은 함께 지킬 수 없는 조건이지만 네 변형이 똑같이 처리해 비교에 영향이 없습니다. 게임의 입력 순서로는 공성전의 탑을 맞히지 못하지만, 장르에 맞춘 입력은 넣지 않기로 했고([ADR 0007](docs/adr/0007-game-scene-harness-controlled-capture.md)) 바꾸면 게임을 모두 다시 찍어야 합니다.

### 순서와 확인받을 지점

1. ~~구조 · 프롬프트 · 스킬 · 파일럿 규모 확인~~ (2026-12-25 승인)
2. ~~하네스 준비~~ (2026-12-25 완료, [notes/history.md](notes/history.md)의 "2026-12-25 · 하네스 · 게임 · 애니메이션 장면 준비"). 영상 준비가 같이 쓸 것은 이렇습니다.
   - 상한: 프리셋 항목에 `timeoutMinutes` · `maxBudgetUsd`를 적습니다. 한 프롬프트에는 상한이 하나여야 합니다. effort `max`에는 상한이 없습니다.
   - 시간별 화면: `scripts/sheet.mjs`의 `sheet(…, { ...TIMED_SHEET, path })`가 8장을 4×2 한 장(2560px)으로 합칩니다.
   - 매체: 새 기준표에 `medium`(`video`)을 적고([ADR 0008](docs/adr/0008-new-rubrics-name-their-medium.md)), `docs/media.js`의 `MEDIA`에 한 줄, `docs/<매체>/index.html`을 더합니다. 매체 띠는 다섯 개까지 320px에도 들어갑니다.
3. ~~파일럿 18회 → `npm run update` → 측정과 평가 확인~~ (2026-12-26 완료, [notes/history.md](notes/history.md)의 "2026-12-26 · 실행 · 게임 · 애니메이션 장면 파일럿 18회")
4. ~~2단계에 남길 스킬 승인~~ (2026-12-26 승인: 게임 `threejs-graphics` · `awesome-gamedev`, 장면 `threejs-graphics` · `threejs-cinematic`) → ~~2단계 40회~~ (2026-12-27 완료) → 3단계(할 일 7번) · 장르 폭의 구체적 요청 정하기(위 "2단계 뒤에 정할 것")
5. `notes/`, RESULTS의 관찰, README(네 언어)의 결과 요약

## 영상 벤치마크 계획 (2026-12-25 승인)

영상 스킬이 만든 영상 파일을 스킬끼리 비교합니다. 용어는 [GLOSSARY.md](GLOSSARY.md)의 "영상"에 있습니다. 갤러리에는 매체 페이지 `docs/video/`를 더합니다([ADR 0004](docs/adr/0004-gallery-medium-pages.md)). 게임(`docs/games/`) · 애니메이션 장면(`docs/scenes/`)과는 따로입니다. 그 둘은 브라우저에서 실시간으로 도는 코드를 비교하고, 영상은 렌더한 파일을 비교합니다. 영상 파일은 git 밖, AI-play-repo의 릴리스에 둡니다([ADR 0005](docs/adr/0005-videos-in-ai-play-repo-releases.md)).

### 프롬프트

| 주제 | 간단 요청 | 구체적 요청 | 내용 |
|---|---|---|---|
| 제품 홍보 | `video-teaser-brief` | `video-teaser-full` | 가상의 하루 한 줄 일기 앱 "한줄" 출시 티저(2027-03-02 출시) |
| 개념 설명 | `video-rainbow-brief` | `video-rainbow-full` | 중학생용 "무지개는 왜 생길까?" 굴절 · 분산 · 반사, 빨강 42° · 보라 40° |
| 데이터 이야기 | `video-orders-brief` | `video-orders-full` | 한끼배달 2026 하반기. 슬라이드 실적 프롬프트와 같은 숫자(월별 주문 수, 2,836만 건 +18.7%, 34 → 29분) |

- **같은 요구사항**: 1920×1080 · 30fps · 15초 H.264 MP4 하나를 `video.mp4`로 남깁니다. 소리는 넣어도 되고 안 넣어도 됩니다. 소리를 알아서 만드는 것도 모델과 스킬의 능력으로 봅니다. 넣으면 파일에 합칩니다. 계정이나 API 키가 드는 서비스는 쓰지 않고, 이 컴퓨터의 도구와 버전을 고정한 CDN · npm은 씁니다. 밖에서 받은 글꼴 · 이미지 · 소리는 재배포 가능한 라이선스만 쓰고 출처를 마지막 답변에 적습니다. 소스 코드를 남기고, 화면 글자는 한국어입니다.
- **구체적 요청**: 실제 제작 문서처럼 썼습니다. 티저는 크리에이티브 디렉터의 브리프와 6숏 표(시간 · 화면 · 움직임 · 글자 · 전환), 무지개는 교육 PD의 원고와 5장면 표, 실적은 데이터 표시 규칙(축 0 시작, 막대 비율 오차 2% 이내, 카운트업 0.8초)과 5숏 표입니다. 헥스 색 · 글꼴 · 소리 가이드 · 완료 기준(숏 경계 ±0.1초, 글자 1.5초 이상)이 들어갑니다. 연출은 바꿔도 되지만 이유를 적게 하고, 숫자와 과학 내용은 못 바꾸게 했습니다.
- **파일**: 승인된 초안은 git 밖의 `work/prompt-drafts/video-prompts.md`에 있습니다. 하네스 준비 때 `prompts/<ID>.md` 6개로 옮깁니다.
- **요구 항목**: 두지 않습니다. 영상에는 페이지 글자(DOM)가 없어 OCR이 필요하기 때문입니다. 요구한 글자와 숫자는 judge가 시간별 화면에서 보고, check는 형식을 잽니다.

### 스킬 (2026-12-25 확정)

별 수는 2026-12-24 GitHub API 기준입니다([조사 기록](notes/research/2026-12-24-video-image-skills.md)). 커밋은 setup 때 고정합니다.

| 변형 | 스킬 | 별 | 라이선스 | 부르는 스킬 | 설치 |
|---|---|---|---|---|---|
| 기준선 | 없음 | – | – | – | – |
| `hyperframes` | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes): HTML · GSAP을 프레임마다 찍어 MP4로 | 113k | Apache-2.0 | `hyperframes` | 새로 설치 |
| `remotion` | [remotion-dev/skills](https://github.com/remotion-dev/skills): React를 MP4로 | 10.2k | Remotion은 개인 · 직원 3명 이하 무료 | `remotion-best-practices` | 새로 설치 |
| `visual-explainer-video` | visual-explainer `generate-video`: 영상용 HTML을 Playwright로 찍어 FFmpeg로 | 11.9k | MIT | `visual-explainer:generate-video` | 이미 있음 |
| `huashu-design` | huashu-design: HTML 애니메이션을 MP4로 내보내기 | 32.8k | MIT | `huashu-design:huashu-design` | 이미 있음, 슬라이드 변형을 그대로 씀 |

- 부르는 스킬의 정확한 이름은 setup 때 플러그인 이름을 보고 확인합니다.
- `auto` 변형은 파일럿 뒤에 정합니다.
- 뺀 것: archify(다이어그램 Story 전용), Manim(수식용 TeX 필요), anything2explainer(비상업 라이선스), video-shotcraft(실제 웹페이지를 찍는 흐름), 생성 모델 스킬(Higgsfield · fal · Runway, API 키).
- **사용 기록 전송**: 영상 실행마다 `HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1`을 넣어 HyperFrames의 전송을 끕니다. HyperFrames 스킬은 첫 실행 전에 알리고 거절하지 않으면 보내는데, 벤치마크에는 거절할 사람이 없습니다. Remotion은 CLI 렌더에서 라이선스 키가 있을 때만 보내므로 보내지 않습니다. 다만 브라우저 안 렌더(`renderMediaOnWeb()`)는 키가 없어도 보내고 끌 수 없습니다. 이 예외는 HOW-IT-WORKS에 적습니다. visual-explainer와 huashu-design에는 전송 코드가 없습니다.
- **실행 환경**: 다른 실행과 같은 Windows에서 돌립니다. HyperFrames의 프레임 정확 캡처는 Linux 전용이라 Windows에서는 대체 방식으로 찍습니다. 렌더 실패도 그 스킬의 결과로 셉니다.

### 실행 매트릭스

| 단계 | 조합 | 회수 | 예상 비용 |
|---|---|---|---|
| 1. 파일럿 | 변형 5개 × `video-teaser-brief` · `video-orders-full` × Opus `high` | 10 | $30–100 |
| 2. 나머지 프롬프트 | 변형 5개 × 나머지 프롬프트 4개 × Opus `high` (파일럿을 보고 정함) | 20 | – |
| 평가 | 실행마다 3번 채점 | 10–30 | 약 $3(파일럿) |

- 실행 한 번의 시간 상한은 60분, 비용 상한은 $50입니다. 프리셋은 `video-pilot`입니다.
- 비용은 어림입니다. 영상 실행 기록이 아직 없습니다. 다른 조사에서 HyperFrames는 15초 영상 하나에 23–40분이 걸렸습니다.
- **반복 실행을 하지 않습니다.** 토큰과 저장 용량이 많이 들기 때문입니다.

### 찍기 · 재기 · 평가 (2026-12-25 확정)

- **영상 파일 찾기**: 작업 폴더의 `video.mp4`를 씁니다. 그 이름이 없으면 `output/` 안의 영상 파일 중 가장 긴 것을 쓰고, check에 "이름 다름"으로 남깁니다.
- **렌더 실패**: ffprobe가 영상 스트림과 길이를 읽고 Chrome이 첫 프레임을 띄우면 재생할 수 있는 것으로 봅니다. 그렇지 않으면 렌더 실패입니다. 렌더 실패는 실행으로 세지 않고, 갤러리와 토너먼트에 올리지 않습니다. 메타데이터에 남기고 평가 탭에 스킬별 실패 수로 보입니다.
- **시간별 화면**: 영상 길이를 8등분해 구간마다 가운데에서 1장씩, 모두 8장을 ffmpeg로 뽑습니다. judge에게는 4×2로 합친 JPEG 한 장을 주고, 갤러리 카드에는 5번째 장을 씁니다.
- **check**가 잽니다.
  - 형식: 해상도, fps, 길이(15초 ±0.5초), 코덱, 파일 이름. 어긋난 것은 갤러리에 보입니다.
  - 화면: 검은 화면, 멈춘 화면.
  - 소리: 소리 유무, 평균 음량(LUFS), 최고 음량(찢어짐), 무음 구간.
- **judge**는 시간별 화면 한 장과 check 측정값을 봅니다. 소리는 "소리 있음" 같은 사실만 알리고, 점수를 매기지 않습니다. 소리와 움직임의 부드러움은 토너먼트에서 사람이 고릅니다. 실행마다 3번 채점해 기준별 중앙값을 씁니다.

| 기준 | 보는 것 | 가중치 |
|---|---|---|
| 시각 완성도 (핵심 기준) | 구도, 색, 글자 배치, 숏끼리의 일관성 | 30 |
| 요구 따르기 | 브리프 · 숏 리스트를 따랐는지, 숫자 · 과학 내용이 정확한지 | 25 |
| 연출 | 시간별 화면 순서에서 보이는 숏 구성, 전환, 흐름 | 20 |
| 글자 | 읽기 쉬운지, 맞춤법, 안전 영역 | 15 |
| 기술 완성도 (자동) | 형식 위반, 검은 화면 · 멈춘 화면 (check가 잼) | 10 |

### 저장과 공개 (2026-12-25 확정, [ADR 0005](docs/adr/0005-videos-in-ai-play-repo-releases.md))

- **AI-play-repo 릴리스**: 프롬프트마다 릴리스 하나(태그 `dsc-<프롬프트 ID>`), 그 안에 실행마다 파일 하나(`<실행 ID>.mp4`)를 둡니다. 다시 올리면 같은 이름의 파일만 덮어씁니다. 릴리스에는 git 같은 기록이 없어 예전 파일이 남지 않습니다. 프롬프트를 갤러리에서 빼면 `gh release delete dsc-<프롬프트> --cleanup-tag`로 지웁니다.
- **첫 커밋**: AI-play-repo는 비어 있어 릴리스를 만들 수 없습니다. README.md를 첫 커밋으로 올리고 모든 태그가 이 커밋을 가리키게 합니다. README에는 무엇을 보관하는지, 어느 프로젝트에서 왔는지, 갤러리 링크, 라이선스를 적습니다. 라이선스는 CC BY 4.0이고, 결과물에 든 남의 글꼴 · 소리 등은 각자의 라이선스를 따른다고 적습니다.
- **원본 그대로**: 다시 인코딩하지 않습니다. 50MB를 넘으면 사용자에게 알립니다.
- **git에서 빼기**: `docs/results` 아래의 영상 파일(.mp4 · .webm · .mov · .mkv)은 `.gitignore`로 뺍니다. 영상 실행의 공개본에는 소스 코드, 사진, 기록만 남습니다. 올리기 전에는 로컬 파일을, 올린 뒤에는 로컬과 GitHub Pages 모두 릴리스 주소를 재생합니다.
- **upload 단계**: 사람이 직접 돌리는 `npm run upload`입니다. judge 다음, site 전에 돌리며 bench와 `npm run update`는 올리지 않습니다.
  - 올리기 전에 실행의 마지막 답변에 적힌 출처 · 라이선스 목록과, 소스 폴더에서 찾은 글꼴 · 소리 · 이미지 파일을 보여 주고 사람의 확인을 받습니다. 출처가 없거나 라이선스가 불분명하면 올리지 않고 로컬에만 둡니다. 평가는 그대로 합니다.
  - 올린 뒤 `meta.json`에 주소 · 크기 · sha256을 적고, sha256이 같으면 다시 올리지 않습니다.
  - site는 아직 올리지 않은 실행을 목록으로 알립니다.
- `gh release upload`는 확장자로 파일 형식을 정합니다. 이 PC는 `.mp4`를 `video/mp4`로 등록해 두었습니다.

### 갤러리: 영상 매체 페이지

- **갤러리 카드**: 사진(시간별 화면 5번째 장)만 보이고 영상은 불러오지 않습니다. 소리가 있으면 "소리 있음" 표시를 답니다.
- **자세히 보기**: 영상 하나와 시간별 화면 8장 줄(누르면 그 시각으로), 그리고 길이 · 해상도 · fps · 코덱 · 용량 · 소리 정보를 보여 줍니다.
- **나란히 비교 · 토너먼트**: 2–4칸을 조작 막대 하나로 함께 재생합니다.
  - 한 영상을 기준 시계로 삼고, 나머지가 1프레임 넘게 어긋나면 그 시각으로 맞춥니다.
  - 재생 · 멈춤 · 탐색 · 속도 · 한 프레임씩 넘기기가 모든 칸에 함께 적용됩니다. 모든 칸이 같은 초를 보이고, 짧은 영상은 마지막 화면에서 멈춰 기다립니다.
  - 소리는 처음에 모두 꺼 두고, 한 칸만 켤 수 있습니다.
- **불러오기**: 화면을 열 때만 영상을 부르고, 처음에는 길이 정보만 받습니다(`preload="metadata"`).
- **만료된 주소**: 릴리스 주소는 서명된 임시 주소로 넘어가고, 그 서명은 300초 뒤 끝납니다. 오류(네트워크 오류, code 2)가 나면 원래 주소를 다시 넣고 보던 시각으로 돌아갑니다. 로컬 서버로 흉내 내 Chrome에서 확인했습니다. Safari · Firefox · 휴대폰은 구현한 뒤 사용자가 직접 확인합니다.
- **매체 띠**: 휴대폰에서는 짧은 이름으로 다섯 매체가 한 줄에 들어갑니다. `MEDIA`에 `short`를 적습니다.
- **매체 판단**: 영상 기준표에 `medium: "video"`를 적습니다([ADR 0008](docs/adr/0008-new-rubrics-name-their-medium.md)).

### 순서와 확인받을 지점

1. ~~구조 · 저장 · 프롬프트 · 스킬 · 파일럿 규모 확인~~ (2026-12-25 승인)
2. 하네스 준비. 커밋 전에 `mattpocock-skills:code-review`로 검토합니다.
   1. ffmpeg를 winget으로 설치하고 doctor가 확인하게 합니다.
   2. HyperFrames와 Remotion 스킬을 커밋에 고정하고(setup), 변형 · 프리셋(60분, $50) · 사용 기록 차단 환경 변수를 넣습니다.
   3. `prompts/` 6개를 씁니다.
   4. shots · check에 영상 파일 찾기, 렌더 실패 판정, 시간별 화면, 형식 · 화면 · 소리 측정을 더합니다.
   5. 기준표와 judge 자료를 정합니다. 게임과 장면은 채점을 그만두었으므로([ADR 0009](docs/adr/0009-games-and-scenes-are-not-scored.md)), 영상은 채점할지 먼저 확인받습니다.
   6. AI-play-repo에 README 첫 커밋, `.gitignore`, `npm run upload`를 만듭니다.
   7. 갤러리에 `docs/video/`와 함께 재생하는 플레이어를 만들고, [GLOSSARY.md](GLOSSARY.md)의 "매체"를 고칩니다.
   8. HOW-IT-WORKS와 README(네 언어)의 실행 환경을 고칩니다.
3. 비용을 다시 확인받고 파일럿 10회 → `npm run update` → 측정과 평가 확인 → `npm run upload`(사람이 확인) → `npm run site`
4. 2단계 20회를 정해 돌립니다.
5. `notes/`, RESULTS의 관찰, README(네 언어)의 결과 요약

## 재개 준비

기존 로컬 저장소에서 `git pull --ff-only`를 실행합니다. 다른 머신에서는 `git clone https://github.com/quasar2yh/design-skill-combo.git`으로 시작합니다.

```sh
npm ci
npm run setup
npm run doctor   # 준비물 · 로그인 · 스킬 설치 점검
npm run bench -- --preset standard,prototype,features,features-models --dry-run   # 남은 실행 0개가 보여야 합니다
```

준비물은 Node.js 20 이상, Git, 로그인된 Claude Code CLI, 스크린샷용 Chrome 또는 Edge입니다. 갤러리만 열려면 `npm run serve`를 실행하고 `http://127.0.0.1:4173/`을 엽니다.

사용 한도에 걸리면 실행이 멈추고, 한도가 풀리는 시각이 화면에 나옵니다. 그때까지 한 것은 OS 임시 폴더(`design-skill-bench/`)와 CLI의 대화로 남습니다. 한도가 풀린 뒤 같은 컴퓨터에서 같은 명령을 다시 실행하면 성공한 결과는 건너뛰고 멈춘 실행은 이어 갑니다. 그 사이에 임시 폴더를 비우거나 프롬프트 · 스킬 · `run` 설정을 바꾸면 처음부터 합니다. 일부러 처음부터 하려면 `--restart`를 붙입니다. 사람이 끄거나 세션이 끝나 중간에 멈춘 실행은 이어 가지 못하고, 같은 명령이 처음부터 다시 합니다.

실행이 끝나면 `npm run update`(shots + check → judge → site)와 `npm run compare`를 돌립니다.

## 완료 기준

1. `--dry-run`에 남은 실행이 0개로 표시되는지 확인합니다.
2. 갤러리에서 새 결과의 HTML, 스크린샷, 요구 항목, 지표, 평가를 확인합니다. taste-skill 웹사이트 실행이면 `npm run shots` 전에 `scripts/prune-kit.mjs`로 키트를 정리합니다.
3. 메모를 갱신합니다.
   - `notes/<프롬프트>.md`에 직접 확인한 관찰을 적습니다.
   - RESULTS.md의 관찰을 고칩니다.
   - README(네 언어)의 결과 요약에서 실행 횟수를 고칩니다.
4. 사용 한도로 멈춘 실행은 이어서 끝낸 뒤에 갤러리에 올립니다. 끝나기 전에는 `docs/results/`에 아무것도 없습니다. 오류나 시간 상한으로 끝난 실행은 `work/` 같은 git 밖 폴더로 옮깁니다. `npm run site`는 `docs/results/` 안의 모든 결과를 갤러리에 넣습니다.
5. 끝난 할 일은 이 파일에서 지우고, [notes/history.md](notes/history.md) 맨 위의 "쓰는 법"대로 항목을 더합니다.

## 새 세션에 붙여넣을 프롬프트

> 이 저장소를 `git pull --ff-only`한 상태야. `AGENTS.md`와 `RESUME.md`를 읽고, "할 일"의 "어디서 시작할까" 순서대로 이어서 진행해줘. 실행이 끝나면 `npm run update`와 `npm run compare`로 갱신하고, 결과를 직접 확인해서 `notes/`, RESULTS.md의 관찰, README(네 언어)의 결과 요약을 고쳐줘. 끝난 할 일은 `notes/history.md`로 옮겨줘. Claude 사용 한도에 걸리면 그 시점의 결과와 남은 조합을 RESUME.md에 기록하고 GitHub에 push 해줘.
