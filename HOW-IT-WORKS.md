# 실행 환경

[README](README.md)의 "실행 환경"을 자세히 적은 기술 노트입니다. 다음 네 가지를 다룹니다.

- 하네스가 실행 하나를 어떻게 띄우는지
- 변형마다 무엇이 다르고 무엇이 같은지
- 스킬이 정말 빠졌는지 어떻게 확인하는지
- 이 환경이 통제하지 못하는 것은 무엇인지

코드로는 [scripts/run.mjs](scripts/run.mjs), [scripts/codex.mjs](scripts/codex.mjs), [scripts/fss.mjs](scripts/fss.mjs), [bench.config.json](bench.config.json)의 `variants`와 `run`이 기준입니다.

## 실행 하나가 도는 순서

1. **빈 폴더를 만듭니다.** 위치는 저장소 밖 `<OS 임시 폴더>/design-skill-bench/<run-id>`이고, `BENCH_WORK_DIR`로 바꿀 수 있습니다. 저장소 밖에 두어서 모델이 이 하네스 코드나 다른 실행의 결과를 읽지 못하게 합니다. 프롬프트에 입력 파일이 있으면 `fixtures/<프롬프트>/`만 복사합니다.
2. **CLI를 새로 띄웁니다.** 그 폴더에서 `claude -p`를 실행하고, GPT 모델이면 `codex exec`를 실행합니다. 실행마다 새 대화를 쓰므로 실행끼리 대화가 이어지지 않습니다. CLI가 저장한 대화는 한도로 멈췄을 때 이어 가는 데만 쓰고, 실행이 끝나면 하네스가 지웁니다.
3. **스트림을 읽습니다.** 출력은 stream-json으로 받습니다. 시작할 때 보고되는 스킬·플러그인 목록, 도구와 스킬 호출, 사용 한도 이벤트를 기록합니다. 시간 상한이 있으면, 그 시간이 지났을 때 프로세스를 끝냅니다. 메시지가 여럿인 방식(아래 "방식")은 앞 메시지의 답이 끝날 때마다 다음 메시지를 보냅니다.
4. **결과를 옮깁니다.** 다음 항목을 `docs/results/<프롬프트>/<run-id>/`로 복사합니다. 로컬 경로와 사용자 이름, 로그인한 Claude 계정의 이메일 주소는 익명화합니다.
   - 폴더에 새로 생기거나 바뀐 파일
   - 정리한 트랜스크립트
   - 실행한 명령(`command.txt`)
   - 지표(`meta.json`)

게임과 애니메이션 장면은 옮기는 방법이 조금 다릅니다. 찍고 재는 데 전체 결과물이 필요하기 때문입니다.

- 파일 하나의 상한이 20MB가 아니라 100MB입니다. 페이지가 `node_modules`에서 바로 불러오는 npm 패키지도 함께 옮기고, 목록을 `meta.json`의 `packages`에 적습니다.
- 찍고 재기가 끝나면 `npm run public`이 페이지가 불러오는 파일과 소스 코드만 남깁니다. 나머지는 git 밖의 `work/full/<프롬프트>/<run-id>/`로 옮기고, 목록과 크기를 `meta.json`의 `public`에 적습니다. 그래서 갤러리와 저장소의 `output/`에는 모델이 만든 파일이 다 있지 않을 수 있습니다. 까닭은 [ADR 0006](docs/adr/0006-game-scene-public-copy.md)에 있습니다.

## 한도로 멈춘 실행을 이어 가기

사용 한도에 걸리면 하네스는 돌던 실행을 버리지 않고 남깁니다. 한도가 풀린 뒤 같은 명령을 다시 돌리면 멈춘 곳부터 이어 갑니다. 까닭은 [ADR 0011](docs/adr/0011-keep-runs-stopped-by-a-limit.md)에 있습니다.

- **남기는 것**: 작업 폴더, 그때까지의 스트림(`<work>.raw.jsonl`), CLI가 저장한 대화, 어디까지 했는지 적은 `<run-id>.paused.json`입니다. 모두 git 밖에 있고, `docs/results/`에는 끝난 뒤에만 씁니다.
- **이어 갈 때**: Claude Code는 `--resume <세션>`, Codex는 `codex exec … resume <대화>`로 같은 대화를 엽니다. 멈춘 메시지를 다시 보내는 대신 "사용 한도 때문에 작업이 중간에 멈췄어. 한도가 풀렸으니 멈춘 곳부터 이어서 그 요청을 끝내줘."를 보냅니다. FSS는 그 뒤로 남은 단계를 보냅니다.
- **지표**: 시간, 비용, 토큰, 턴은 멈추기 전과 뒤를 더합니다. 한도가 풀리기를 기다린 시간은 넣지 않습니다. 시간 상한과 비용 상한도 남은 만큼만 줍니다. 멈춘 때, 한도 종류, 그때의 CLI 버전은 `meta.json`의 `pauses`에 남습니다.
- **처음부터 다시 하는 경우**: 프롬프트, 스킬 커밋, 모델, `run` 설정(시간 상한 · 비용 상한 · 동시 실행 수는 빼고)이 바뀌었거나, 작업 폴더나 대화가 없어졌거나, `--restart`를 준 경우입니다. 앞의 두 경우에는 까닭을 화면에 알립니다.
- **남기지 않는 경우**: 오류나 시간 상한으로 끝난 실행, 사람이 끈 실행입니다. 이어 가지 않습니다.

`--dry-run`은 이어 갈 실행을 `continues`로 표시합니다.

## 변형마다 다른 것

방식이 같으면 변형끼리 다른 것은 두 가지뿐입니다. 불러오는 플러그인과, 프롬프트 앞에 붙이는 스킬 호출입니다.

| 변형 | 불러오는 플러그인 (`--plugin-dir`) | 모델에게 보내는 프롬프트 |
|---|---|---|
| `baseline` | 없음 | 프롬프트 원문 |
| `auto` | 5개 모두 | 프롬프트 원문. 스킬을 쓸지, 어느 것을 쓸지는 모델이 정합니다 |
| `auto-slides` | 슬라이드 스킬 3개(frontend-slides · huashu-design · html-ppt)를 더한 8개 모두 | 슬라이드 프롬프트용. `auto`와 같이 원문 그대로입니다. `auto`에 더하지 않은 것은 지난 `auto` 실행과 조건을 같게 두기 위해서입니다 |
| `threejs-skills` | threejs-skills 하나(스킬 18개) | 프롬프트 원문. 이 스킬 묶음에는 먼저 부를 진입 스킬이 없어서, 스킬 변형 가운데 이것만 호출을 붙이지 않습니다. 쓸지, 어느 것을 쓸지는 모델이 정하고, 부른 스킬은 `skillCalls`에 남습니다 |
| 스킬 변형 | 그 스킬이 든 플러그인 하나 | `/<플러그인>:<스킬>` 뒤에 원문. 예: `/archify:archify 가상의 음식 배달 플랫폼…` |

- 스킬 변형은 플러그인 단위로 불러오므로, 같은 플러그인의 다른 스킬도 함께 보입니다. 예를 들어 `effective-html-wireframe`에서는 effective-html의 스킬 8개가 모두 보이고, 그중 `html-wireframe`을 슬래시 명령으로 호출합니다.
- 게임과 애니메이션 장면 프롬프트에는 `auto` 변형을 두지 않습니다. `threejs-game-skills`에는 외부 생성 서비스(Tripo · Gemini · ElevenLabs)를 부르는 기능이 있지만 API 키 없이 돌립니다.
- 인자가 필요한 변형은 `invokeArgs`를 스킬 이름 뒤에 붙입니다. 예: `/diagram-design:import-mermaid order-flow.mmd --format=html …`

## 방식

위 표는 메시지 하나로 끝나는 `basic` 방식입니다. `--modes`로 다른 방식을 고릅니다. `fss`와 `steps`(갤러리의 "단계 프롬프트")는 구체적 요청(`-full` 프롬프트)에만 쓸 수 있습니다. 방식은 변형과 따로 `meta.json`의 `mode`에 남습니다([ADR 0010](docs/adr/0010-fss-one-conversation-own-field.md)).

| 방식 | 불러오는 플러그인 | 모델에게 보내는 메시지 |
|---|---|---|
| `basic` | 변형대로 | 프롬프트 하나 |
| `fss` | 변형대로 | 시작 스킬을 붙인 프롬프트, 이어서 하위 스킬마다 메시지 하나. 모두 한 대화입니다 |
| `steps` | 없음(`baseline`만) | `--steps-of`로 고른 묶음의 `fss`와 같은 문구. 스킬 호출과 스킬을 쓰라는 문장은 뺍니다 |

- FSS를 돌릴 수 있는 변형은 `prompts/fss/<변형>.json`이 있는 다섯 개(`threejs-skills` · `threejs-graphics` · `threejs-cinematic` · `threejs-game-skills` · `awesome-gamedev`)입니다. 이 파일에 단계의 차례와 단계마다의 할 일이 있고, 모든 묶음이 함께 쓰는 틀은 `prompts/fss/frame.json`에 있습니다.
- 단계는 게임인지 장면인지, 어느 프롬프트인지에 따라 미리 정해져 있습니다. 첫 메시지까지 세어 6–14개입니다. `threejs-cinematic`은 스킬이 하나라 하위 스킬 대신 참고 파일을 차례로 쓰게 합니다.
- `threejs-skills`는 `basic`에서는 스킬을 부르지 않지만, `fss`에서는 `threejs-fundamentals`부터 차례로 부릅니다.
- Claude Code에는 프로세스 하나에 메시지를 차례로 보냅니다(`--input-format stream-json`). Codex는 메시지마다 `codex exec`를 띄워 같은 대화를 이어 갑니다. 보내는 문구는 같고, 스킬을 부르는 방법만 다릅니다.
- 단계마다 보낸 문구, 시간, 비용(Claude Code만), 턴은 `meta.json`의 `steps`에, 답은 `response.md`에 단계별로 남습니다. 갤러리의 "자세히"에서 볼 수 있습니다.

## 모든 변형에 똑같은 것

| 항목 | 내용 |
|---|---|
| Claude Code | 실행 시점에 설치된 버전입니다. `meta.json`의 `claudeVersion`에 남습니다 |
| 시스템 프롬프트 | Claude Code 기본 시스템 프롬프트에 공통 지시 하나를 덧붙입니다(`--append-system-prompt`). 공통 지시는 묻지 말고 끝까지 할 것, 요청한 언어로 답할 것, 파일은 작업 폴더에 저장할 것, 브라우저를 열거나 서버를 띄우거나 게시하지 말 것입니다 |
| 도구 | `run.allowedTools`(Bash, Read, Write, Edit, Skill, Task, WebSearch 등)는 묻지 않고 허용합니다. `run.disallowedTools`(Artifact, 예약 실행, 원격 실행 등)는 뺍니다. 권한 모드는 `acceptEdits`이고 권한 질문은 띄우지 않습니다 |
| 상한 | 실행당 40분, $25입니다. 오래 걸리는 매체는 프리셋 항목에 `timeoutMinutes` · `maxBudgetUsd`를 적어 상한을 따로 둡니다. 게임과 애니메이션 장면(`game-pilot` · `scene-pilot` · `games` · `scenes` · `scenes-genres`)은 60분, $50입니다. effort `max`로 돌리는 실행에는 시간과 비용 상한을 두지 않습니다(`games-max` · `scenes-max`). `--timeout`, `--budget`은 모두 덮어씁니다. `fss-pilot`은 메시지가 많아 240분, $60입니다. 같은 프롬프트의 실행은 effort `max`와 메시지가 여럿인 방식을 빼면 상한이 모두 같아야 하므로, 한 프롬프트에 상한이 다른 프리셋을 함께 돌리면 멈추고 알립니다. 실행에 쓴 상한은 `meta.json`의 `caps`에 남고, `--dry-run`에도 실행마다 보입니다. 프리셋 없이 `--prompt`로 돌리면 기본 상한을 쓰므로(effort `max`는 이때도 상한 없음), 상한이 다른 프리셋의 실행과 견주려면 `--timeout`, `--budget`을 맞춰 적습니다 |
| 환경 변수 | 하네스를 띄운 셸의 것을 물려받습니다. 다만 외부 생성 서비스의 API 키(`run.withoutEnv`의 `TRIPO_API_KEY` · `GEMINI_API_KEY` · `ELEVENLABS_API_KEY`)는 뺍니다. 키가 있는 컴퓨터에서만 스킬이 유료 기능을 쓰는 일을 막습니다 |
| Claude Code 내장 구성 | Claude Code 자체의 내장 플러그인(`cc-plugin-*@builtin`)과 서브에이전트(Explore, Plan, general-purpose 등)는 변형과 상관없이 같습니다 |

## baseline에서 스킬을 빼는 방법

이 저장소에서 Claude Code를 열면 스킬이 여러 경로로 들어옵니다. 벤치마크 실행은 경로마다 다음과 같이 막습니다.

| 스킬이 들어오는 경로 | 실행에서 막는 방법 |
|---|---|
| 사용자 폴더 `~/.claude`의 개인 스킬, 설치한 플러그인, 사용자 설정의 `enabledPlugins`, 훅, CLAUDE.md | `--setting-sources project`를 줘서 사용자 설정을 읽지 않습니다 |
| 이 저장소의 `.claude/settings.json`. `npm run setup`이 여기서 플러그인 8개를 프로젝트 범위로 켭니다. 게임 · 장면용 스킬 5종(`benchOnly`)은 켜지 않고 `.cache/plugins/`에만 둡니다 | 작업 폴더가 저장소 밖 빈 임시 폴더라 읽을 프로젝트 설정이 없습니다 |
| Claude Code 번들 스킬 | 실행마다 만드는 설정 파일(`--settings`)에 `disableBundledSkills: true`를 넣습니다. 그래도 남는 `design` · `doctor` · `plugin-authoring`은 `skillOverrides`로 끕니다 |
| MCP 서버와 claude.ai 커넥터 | `--strict-mcp-config`를 주고 MCP 설정은 넘기지 않습니다. 그래서 하나도 붙지 않습니다 |
| 변형이 넣는 플러그인 | `--plugin-dir .cache/plugins/<id>`로 변형의 `plugins`에 있는 것만 넣습니다. baseline은 이 목록이 비어 있습니다 |

Claude Code는 불러온 스킬의 이름과 설명만 모델의 컨텍스트에 넣습니다. 모델은 그 목록을 보고 Skill 도구로 스킬을 부릅니다. baseline에도 Skill 도구는 있지만 목록이 비어 있습니다. 그래서 모델은 스킬이 있다는 것을 모르고, 스스로 부를 수도 없습니다.

baseline 실행의 실제 명령은 다음과 같습니다. `command.txt`에서 프롬프트와 긴 인자를 줄였습니다.

```text
claude -p "<프롬프트>" --model claude-opus-5-5 --effort high
  --output-format stream-json --verbose --session-id <실행마다 새로 만든 ID>
  --setting-sources project --strict-mcp-config --settings <work>/<run-id>.settings.json
  --permission-mode acceptEdits --permission-prompts none --max-budget-usd 25
  --append-system-prompt "<공통 지시>" --allowed-tools … --disallowed-tools …
```

스킬 변형은 여기에 `--plugin-dir .cache/plugins/<id>`가 붙고, 프롬프트 앞에 `/<플러그인>:<스킬>`이 붙습니다. 메시지가 여럿인 방식은 프롬프트 인자 대신 `--input-format stream-json --replay-user-messages`를 주고, `command.txt`에 보낸 메시지를 `[message N]`으로 모두 적습니다. 2026-12-27 전의 실행은 `--session-id` 대신 `--no-session-persistence`를 썼습니다. 모델이 받는 입력은 같습니다.

## 빠졌는지 확인하는 방법

Claude Code는 실행을 시작하면서 stream-json 첫 줄(`system/init`)에 그 세션의 도구, 스킬, 플러그인, 서브에이전트, MCP 서버 목록을 보냅니다. 이 줄은 `transcript.jsonl`의 첫 줄로 남고, 하네스는 그중 일부를 `meta.json`에 옮깁니다.

| `meta.json` 필드 | 내용 |
|---|---|
| `skillsAvailable` | init에 보고된 스킬 목록 |
| `pluginsLoaded` | init에 보고된 플러그인 중 Claude Code 내장이 아닌 것 |
| `skillCalls` | 모델이 Skill 도구로 직접 부른 스킬. 스킬 변형은 슬래시 명령으로 스킬을 처음부터 넣기 때문에 대개 비어 있습니다. FSS에서 차례로 부른 스킬은 `steps`에 있습니다 |
| `toolCounts`, `subagents` | 도구별 호출 수, 서브에이전트 호출 수 |

다음은 같은 다이어그램 프롬프트를 Opus `high`로 돌린 예입니다.

| 실행 | `pluginsLoaded` | `skillsAvailable` | `skillCalls` |
|---|---|---|---|
| [baseline](docs/results/diagram/diagram__baseline__opus__high/meta.json) | 없음 | 없음 | 없음 |
| [archify](docs/results/diagram/diagram__archify__opus__high/meta.json) | archify | `archify:archify` | 없음 (슬래시 명령으로 호출) |
| [auto](docs/results/diagram/diagram__auto__opus__high/meta.json) | 5개 | 12개 | `diagram-design:diagram-design` |

2026-12-23 기준으로 `docs/results`의 baseline 53회(Claude Code 52회 · Codex 1회)는 세 필드가 모두 비어 있습니다. bash에서 다음 명령으로 직접 확인할 수 있습니다. 필드가 비어 있지 않은 실행만 출력합니다.

```bash
node -e "for (const f of process.argv.slice(1)) { const m = require('./' + f); const n = [m.skillsAvailable, m.skillCalls, m.pluginsLoaded].map((a) => (a ?? []).length); if (n.some(Boolean)) console.log(m.id, n) } console.log('checked', process.argv.length - 1)" docs/results/*/*__baseline__*/meta.json
```

## Codex CLI (GPT 모델)

Codex CLI에는 `--plugin-dir`가 없고, 정해진 폴더에서 스킬을 찾습니다. 그래서 사용자 쪽 경로를 모두 끄고, 변형의 스킬만 작업 폴더의 `.agents/skills/`에 복사합니다([scripts/codex.mjs](scripts/codex.mjs)의 `codexIsolation`).

| 스킬이나 지시가 들어오는 경로 | 실행에서 막는 방법 |
|---|---|
| 사용자 설정 `~/.codex/config.toml` | `--ignore-user-config` |
| 플러그인, 앱(커넥터), 훅 | `--disable plugins`, `--disable apps`, `--disable hooks` |
| 번들 스킬 | `skills.bundled.enabled=false` |
| 개인 스킬 (`~/.agents/skills`, `~/.codex/skills`, `/etc/codex/skills`) | 찾은 스킬마다 경로를 지정해 `enabled = false`로 끕니다 |
| 상위 폴더의 AGENTS.md 같은 프로젝트 문서 | `project_root_markers=[]`, `project_doc_max_bytes=0` |
| 이 저장소의 스킬 사본과 다른 실행의 결과 | 샌드박스 권한으로 다음 폴더의 읽기를 막습니다: `.cache/plugins`, `.cache/src`, `.agents/skills`, `docs/results`, 개인 스킬 폴더 |
| 변형이 넣는 스킬 | 변형 플러그인의 `SKILL.md` 폴더만 작업 폴더의 `.agents/skills/`에 복사합니다. baseline은 아무것도 복사하지 않습니다 |

- 대화는 Codex가 저장합니다(2026-12-27 전에는 `--ephemeral`로 저장하지 않았습니다). 실행이 끝나면 `codex delete`로 지웁니다.
- 모든 변형에 같은 개발자 지시를 줍니다. Claude Code와 같은 공통 지시에 문장 하나를 더합니다: 작업 폴더의 `.agents/skills`에 있는 스킬만 쓰고, 없으면 자기 지식으로 끝낼 것.
- Codex에는 슬래시 명령이 없습니다. 그래서 스킬 변형은 프롬프트 앞에 `Use $<스킬> at .agents/skills/<스킬>/SKILL.md for the task below.`를 붙입니다. `import-mermaid`는 스킬이 아니라 명령이므로, 명령 파일을 `.agents/commands/`에 복사하고 그 파일을 따르라고 적습니다.
- Codex CLI는 시작할 때 스킬 목록을 보고하지 않습니다. 그래서 Codex 실행의 `skillsAvailable`에는 하네스가 복사한 스킬 이름을 적습니다.

## 이 환경이 통제하지 않는 것

- **모델이 이미 아는 것.** baseline은 스킬 파일이 컨텍스트에 없는 상태일 뿐입니다. 스킬에 담긴 디자인 관례를 모델이 모른다는 뜻은 아닙니다.
- **CLI 버전.** 실행 시점에 설치된 Claude Code와 Codex를 씁니다. 버전이 바뀌면 기본 시스템 프롬프트와 도구도 바뀝니다. 시간과 비용은 `meta.json`의 `claudeVersion` 또는 `codexVersion`이 같은 실행끼리 비교하세요.
- **작업 폴더 밖 접근.** Claude Code 실행에는 파일 시스템 샌드박스를 걸지 않고 Bash를 허용합니다. 그래서 모델이 스스로 작업 폴더 밖의 파일을 읽는 것까지 막지는 않습니다. 지금까지의 baseline 트랜스크립트에는 스킬 파일을 읽은 기록이 없습니다. `repo-diagram`은 입력이 이 하네스 코드의 사본이라 플러그인 경로가 글자로 나올 뿐입니다.
- **작업 폴더의 상위 폴더.** Claude Code는 작업 폴더에서 위로 올라가며 CLAUDE.md를 찾습니다. 임시 폴더의 상위 폴더(예: 사용자 홈 폴더 바로 아래)에 CLAUDE.md가 있다면 `BENCH_WORK_DIR`로 다른 위치를 지정하세요.
- **네트워크.** WebSearch와 Bash가 허용되어 있어 웹 검색이나 이미지·패키지 내려받기가 가능합니다. 그래서 결과가 외부 사이트 상태에 따라 달라질 수 있습니다.
- **실행마다의 편차.** 같은 조건을 반복해도 결과, 시간, 비용이 달라집니다. 반복 실행 결과는 [RESULTS.md](RESULTS.md)에 있습니다.

## 관련 문서

- 자동 평가 방식: [docs/adr/0001-automated-absolute-evaluation.md](docs/adr/0001-automated-absolute-evaluation.md)
- 게임 · 애니메이션 장면을 찍고 재는 방법: [docs/adr/0007-game-scene-harness-controlled-capture.md](docs/adr/0007-game-scene-harness-controlled-capture.md)
- FSS와 방식: [docs/adr/0010-fss-one-conversation-own-field.md](docs/adr/0010-fss-one-conversation-own-field.md)
- 한도로 멈춘 실행: [docs/adr/0011-keep-runs-stopped-by-a-limit.md](docs/adr/0011-keep-runs-stopped-by-a-limit.md)
- 용어: [GLOSSARY.md](GLOSSARY.md)
- 결과 표와 관찰: [RESULTS.md](RESULTS.md)
