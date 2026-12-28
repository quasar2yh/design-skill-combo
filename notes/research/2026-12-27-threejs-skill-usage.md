# three.js 스킬 묶음 5종의 사용법과 순서 (2026-12-27)

**질문**: 게임 · 장면 벤치마크에 쓰는 다섯 묶음은 각각 어떤 스킬부터 부르고, 하위 스킬을 어떤 순서로 써야 하나? 지금 실행은 그대로 하고 있나?

**결론**
- 다섯 묶음의 쓰는 법이 서로 다릅니다. 순서를 정해 둔 것은 threejs-graphics(라우터 7단계), threejs-cinematic(작업 순서 7단계), threejs-game-skills(디렉터 6단계)입니다. awesome-gamedev는 시작 스킬만, threejs-skills는 첫 스킬만 정해져 있습니다.
- 첫 호출은 다섯 변형 모두 원문의 안내와 맞습니다. 차이는 그 뒤에 있습니다. 진입 스킬을 읽은 모델이 하위 스킬을 거의 열지 않았습니다.
- 가장 크게 어긋난 것은 threejs-graphics의 마지막 검증 단계(16회 중 0회)와 threejs-game-skills의 그래픽 · QA 단계(2회 중 0회)입니다.

## 찾은 것

원문은 `bench.config.json`에 고정한 커밋에서 읽었습니다. 인용한 순서는 각 `SKILL.md`에 있는 것이고, 이 문서가 제안한 것은 "제안"이라고 적었습니다.

### 한눈에 보기

| 묶음 (커밋) | 스킬 수 | 진입 스킬 | 순서 | three.js | 게임 | 장면 |
|---|---|---|---|---|---|---|
| threejs-skills (`9dd1234`) | 18 | 없음. 설명을 보고 저절로 불림 | `fundamentals`가 "Start here", 나머지는 주제별 | r188 | ✓ | ✓ |
| threejs-graphics (`9384ecd`) | 28 | `/threejs-skill-router` | 라우터의 Execution order 7단계 | 0.185 | 그래픽만 | ✓ |
| threejs-cinematic (`97cabb3`) | 1 + 참고 파일 11 | `/threejs-cinematic-scenes` | The order of work 7단계 | r187 | – | ✓ |
| threejs-game-skills (`def2d5b`) | 10 | `/threejs-game-director` | 디렉터의 Phase 1–6 | 0.184 | ✓ | – |
| awesome-gamedev (`2edd54a`) | 82 + 라우터 | `/router`, 게임 전체는 `/game-loop`도 됨 | 라우터 → game-loop → 필요한 전문 스킬 | r187 | ✓ | – |

플러그인으로 넣으면 이름 앞에 플러그인 이름이 붙습니다. 예: `/threejs-graphics:threejs-skill-router`, `/gamedev:router`

### 1. threejs-skills: API 참고서

- **쓰는 법**: 그냥 요청합니다. 최신 three.js API와 흔한 실수를 알려 주는 묶음이고, 작업 절차는 없습니다.
- **순서**: `threejs-fundamentals`가 새 3D 페이지의 시작점입니다. 그다음은 정해져 있지 않습니다.
- **제안하는 순서**: `fundamentals` → `geometry` · `materials` · `textures` → `lighting` → `animation` → (게임이면 `interaction` · `physics` · `audio`) → `shaders` · `postprocessing` → `performance`
- **해당할 때만**: `loaders` · `asset-pipeline`(glTF), `labels`(HTML 라벨), `react-three-fiber`, `webxr`, `exporters`

### 2. threejs-graphics: 그래픽 전문가 묶음

라우터를 먼저 부르고, 결과를 바꾸는 스킬만 골라 다음 순서로 엽니다. 다 여는 묶음이 아닙니다.

| 단계 | 하는 일 | 스킬 (`threejs-` 생략) |
|---|---|---|
| 1 | 무엇을 만들지 고정. 참고 그림이 있으면 해독 | `reference-reading`(그림이 있을 때) |
| 2 | 렌즈 · 구도 · 카메라 전환 | `camera-direction` |
| 3 | 대상을 만들고, 재질 없는 클레이 상태로 형태 확정 | `procedural-geometry` · `procedural-architecture` · `terrain-and-landscapes` · `procedural-vegetation` · `procedural-planets` · `spectral-ocean` · `water-optics` · `procedural-vfx` |
| 4 | 움직임과 공통 노이즈 필드 | `procedural-animation` · `procedural-fields` |
| 5 | 빛과 대기. 형태와 재질이 읽힌 뒤에만 | `lighting-and-gi` · `shadow-systems` · `screen-space-ambient-occlusion` · `atmosphere-aerial-perspective` · `volumetric-clouds` |
| 6 | 후처리. 필요한 것만 | `image-pipeline`(여러 효과를 합칠 때만) · `bloom` · `exposure-color-grading` |
| 7 | 움직임 안정성 확인 → 측정으로 마무리 | `temporal-stability` → `visual-validation` |

- 라우터의 순서에 이름이 없는 5개는 표만 보고 고릅니다: `procedural-materials` · `parallax-occlusion-mapping` · `precipitation-surfaces` · `raymarched-space-effects` · `temporal-surfaces`
- 하위 스킬마다 `references/` · `examples/`가 있고, 라우터는 실제로 쓸모 있는 구현이 예제와 에셋에 많으니 눈여겨보라고 합니다. `SKILL.md`만 읽고 끝내지 않습니다.
- 게임 규칙 · 조작 · HUD를 다루는 스킬은 없습니다.

### 3. threejs-cinematic: 한 스킬 안의 작업 절차

하위 스킬이 없고, 단계마다 `references/`의 파일을 읽습니다. 참고 그림에서 시작하도록 만든 스킬이지만 글로 묘사해도 된다고 적혀 있습니다.

| 단계 | 하는 일 | 읽을 파일 |
|---|---|---|
| 1 | 참고 그림 읽기 → 화면 비율 · 렌즈 · 태양 · 대기 · 색을 적은 브리프 | `SKILL.md` §1 |
| 2 | 뼈대. 후처리 전체를 첫날부터 넣음 | `post-chain` |
| 3 | 주 카메라에서 지형 · 하늘 · 태양 → 주인공 → 식생 → 생명체. 층마다 화면 확인 | `sky-clouds-atmosphere` · `terrain-vegetation` · `hero-materials` · `vehicles-life` |
| 4 | 참고 그림과 나란히 놓고 맞추기 | `testing` |
| 5 | (선택) 이미지 모델에 화면을 실사로 다시 그리게 해 차이를 반영 | `ai-reference-loop` |
| 6 | 숏 → 음악 · 소리 → UI | `SKILL.md` §5, `trailer-music-sound`, `page-ui-delivery` |
| 7 | 움직임 확인. 내보내기 전에 버그 목록 읽기 | `testing` · `lessons`, 4K 렌더는 `offline-render` |

- **벤치마크에서 못 쓰는 것**: 5단계는 화면을 공개 주소에 올려야 해서 "아무것도 올리지 말 것"과 맞지 않습니다. 음악은 ElevenLabs를 씁니다.
- **빠진 자료**: `SKILL.md`는 저장소의 `example/`에서 모듈을 가져다 쓰라고 하고, `testing`이 말하는 도구(`cams.mjs` · `seq.mjs` · `flick.mjs`)도 그 안에 있습니다. 벤치마크는 `skills/`만 넣습니다. README의 설치법도 스킬 폴더만 복사하므로 설치가 틀린 것은 아닙니다.

### 4. threejs-game-skills: 디렉터가 이끄는 제작 단계

`threejs-game-director`를 먼저 부르고, 단계가 시작될 때 그 단계의 스킬만 엽니다. 한꺼번에 열지 말라고 적혀 있습니다.

| 단계 | 하는 일 | 스킬 (`threejs-` 생략) |
|---|---|---|
| 1 | 기획 메모 · 핵심 루프 · 레벨 계획 → Vite 골격 → 플레이되는 첫 판 | `gameplay-systems` |
| 2 | 모델 · 재질 · 조명 · 채점표 | `aaa-graphics-builder` |
| 3 | 전투 · 폭발 · 환경 효과가 있을 때 | `aaa-vfx-builder` |
| 4 | 게임 상태가 안정된 뒤 HUD · 메뉴 | `game-ui-designer` |
| 5 | 결함이나 느려짐이 있을 때 | `debug-profiler` |
| 6 | 브라우저 QA · 화면 캡처 · 봇 플레이 · 빌드 | `qa-release` |
| 에셋 | 1단계와 나란히. API 키가 있을 때 | `image-generator` → `3d-generator`, `audio-generator` |

- **요청의 말이 범위를 정합니다.** "작은 아케이드 게임"이면 좋은 소품에서 멈추고, "premium" · "AAA" · "polished" · "release-ready"가 있어야 전체 과정을 다 합니다.
- README의 권장 요청문은 디렉터 이름과 함께 "Automatically use the relevant gameplay, graphics, VFX, UI, asset generation, audio, debug, and QA skills"를 씁니다.

### 5. awesome-gamedev: 라우터와 game-loop

1. **`router`**: 엔진과 요청 종류를 알아냅니다. 공식 설치는 `AGENTS.md`나 `CLAUDE.md`에 "For any game-development task, load the `router` skill first and follow the skill it points to."를 적는 것까지입니다. 이 줄이 없으면 에이전트가 스킬을 열지 않고 답하는 일이 많다고 합니다.
2. **`game-loop`**: "게임 만들어줘"의 담당입니다. 플레이되는 첫 판 → 직접 해 보기 → 가장 약한 곳 하나 고치기 → 다시 해 보기를 되풀이합니다. 기본은 Arcade(최대 8번)이고 Quick Play 3번, Overdrive 16번, Insane 32번, Ultra 제한 없음입니다. Claude Code의 effort와는 다른 설정입니다.
3. **전문 스킬**: 문제가 생긴 단계에서 하나씩 엽니다. 순서는 정해져 있지 않습니다. three.js 게임에 맞춘 제안은 `threejs-scene-setup` → `input-systems` · `camera-systems` · `physics-tuning` → `level-design` → `threejs-materials-lighting` · `game-visuals` → `game-feel` · `audio-design` · `game-ui-ux` → `web-game-playtest`입니다.

- `game-loop`는 혼자서도 돌고 전문 스킬은 도움이 될 때만 열라고 적혀 있습니다. `/game-loop`로 바로 시작하는 것도 README가 안내하는 방법입니다.

### 지금 실행과 비교 (Opus 5.5 `high`, 스킬 변형 41회의 트랜스크립트)

Skill 도구뿐 아니라 Read와 셸로 읽은 것도 셌습니다. RESULTS의 스킬 열은 Skill 도구만 세므로 더 적게 나옵니다(예: 용 · 구체적의 threejs-graphics는 셸로 5개를 읽었지만 비어 있음).

| 변형 | 회수 | 실제로 연 것 | 원문과 다른 점 |
|---|---|---|---|
| threejs-skills | 8 | 모두 `fundamentals`. `postprocessing` 4회, `materials` 1회 | 호출은 맞음. 게임 2회는 `physics` · `interaction` · `audio`를 열지 않음 |
| threejs-graphics | 16 | 전문 스킬 1–5개가 11회, 0개가 5회 | `temporal-stability` · `visual-validation`은 0회 |
| threejs-cinematic | 9 | `testing` 8회, `lessons` 5회, `post-chain` 4회. 하나도 안 읽은 것이 1회(추상) | 2단계의 `post-chain`과 내보내기 전 `lessons`를 절반쯤 건너뜀 |
| threejs-game-skills | 2 | `gameplay-systems` 2회, `game-ui-designer` 1회 | `aaa-graphics-builder` · `aaa-vfx-builder` · `qa-release`는 0회. QA 도구 자체는 골격에 든 것으로 돌림 |
| awesome-gamedev | 6 | `game-loop`의 `playtesting` 참고 파일 5회 | 라우터와 다른 전문 스킬은 0회 |

스킬을 더 열면 결과가 나아지는지는 이 자료로 알 수 없습니다.

## 이 저장소에 준 영향

- 아직 바꾼 것은 없습니다. [RESUME](../../RESUME.md)의 Opus 5.6 `max` 54회를 돌리기 전에 호출 방식을 정해야 합니다.
- 제안: 지금 변형은 그대로 두고, 권장 순서를 따르게 하는 변형을 새 ID로 더합니다. `invokeArgs`가 이미 있어 하네스는 고치지 않아도 됩니다.

| 새 변형 (제안) | `invoke` | `invokeArgs` |
|---|---|---|
| `threejs-graphics-guided` | `threejs-graphics:threejs-skill-router` | Follow the router's Execution order. Open every specialist skill that applies, with its references and examples, and finish with threejs-temporal-stability and threejs-visual-validation. |
| `threejs-game-skills-guided` | `threejs-game-skills:threejs-game-director` | Automatically use the relevant gameplay, graphics, VFX, UI, debug, and QA skills. Build a playable loop first, then iterate until it passes browser, visual, UI, and performance checks. |
| `awesome-gamedev-router` | `gamedev:router` | 없음 |

- 가운데 문구는 README의 권장 요청문에서 API 키가 드는 에셋 생성과 소리, 그리고 모바일 · 출시 점검을 뺀 것입니다. 첫째 문구는 이 문서가 라우터 원문을 옮겨 쓴 것입니다.
- threejs-skills와 threejs-cinematic은 지금 호출을 유지합니다.

## 출처

- 고정 커밋의 README, `SKILL.md`, `references/`: [threejs-skills](https://github.com/CloudAI-X/threejs-skills) · [threejs-graphics](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills) · [threejs-cinematic](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) · [threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills) · [awesome-gamedev](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)(`docs/INSTALLATION.md`, `router/references/routing-table.md` 포함)
- `game-scene-harness` 브랜치의 `bench.config.json`과 `docs/results/{game,scene}-*/*/transcript.jsonl` 41개 (2026-12-27)
- 고른 까닭과 별 수: [2026-12-24 조사](2026-12-24-threejs-game-scene-skills.md)
