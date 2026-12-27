# three.js 게임 · 애니메이션 스킬 (2026-12-24)

**질문**: three.js로 웹 게임이나 웹 애니메이션을 잘 만들게 돕는 에이전트 스킬 가운데 인기 있거나 새로 뜬 것은 무엇이고, 이 벤치마크의 갤러리(GitHub Pages)로 비교할 수 있나?

**결론**
- three.js 전용으로는 CloudAI-X/threejs-skills(별 5.6k)와 majidmanzarpour/threejs-game-skills(4.0k)가 가장 인기 있습니다. 게임 개발 전반을 다루는 팩으로는 gamedev-skills/awesome-gamedev-agent-skills(17.8k)가 가장 큽니다.
- 결과물이 정적 파일이면 GitHub Pages에서 그대로 열립니다. 빌드 도구를 쓰면 상대 경로로 빌드해야 하고, 서버나 API 키가 드는 기능은 쓸 수 없습니다.
- 이 PC의 헤드리스 Chrome · Edge에서 WebGL2와 WebGPU가 돌아, 하네스가 직접 찍고 잴 수 있습니다.

## 찾은 것

### 스킬 (GitHub API, 2026-12-24)

| 저장소 | 별 | 만든 날 | 최근 푸시 | 라이선스 | 특징 |
|---|---|---|---|---|---|
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | 17,766 | – | 2026-12-20 | Apache-2.0 | `SKILL.md` 83개. router, game-loop, game-feel, web-game-playtest, threejs-scene-setup · materials-lighting · gltf-loading, Phaser · PixiJS |
| [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | 5,625 | 2026-01-19 | 2026-12-23 | MIT | 스킬 18개, three.js r188 기준. 진입 스킬 없이 요청에 맞는 스킬이 불림 |
| [majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills) | 3,979 | 2026-06-14 | 2026-12-10 | MIT | 스킬 10개, `threejs-game-director`가 전체를 이끔. Vite 골격, Playwright로 스스로 플레이해 보는 QA. Tripo · Gemini · ElevenLabs 키는 선택 |
| [dgreenheck/webgpu-claude-skill](https://github.com/dgreenheck/webgpu-claude-skill) | 1,325 | – | – | 없음 | WebGPU · TSL |
| [scottstts/Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills) | 1,157 | 2026-06-19 | 2026-12-04 | MIT | 그래픽 기법 모음, `threejs-skill-router` |
| [lhlGitHub/threejs-architecture-effects](https://github.com/lhlGitHub/threejs-architecture-effects) | 889 | – | – | MIT | 건축 시각화 효과 |
| [michaelheina/threejs-cinematic-skill-for-agents](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) | 420 | 2026-12-04 | 2026-12-10 | MIT | 시네마틱 장면, `threejs-cinematic-scenes` |
| [PlayableIntelligence/game-creator](https://github.com/PlayableIntelligence/game-creator) (옛 OpusGameLabs) | 409 | – | – | 없음 | here.now 배포와 Play.fun 수익화까지 포함 |
| [EnzeD/r3f-skills](https://github.com/EnzeD/r3f-skills) | 140 | – | – | – | React Three Fiber |
| [freshtechbro/claudedesignskills](https://github.com/freshtechbro/claudedesignskills) | 1,580 | – | 2025-11 | MIT | 2025-11 이후 멈춤 |
| [emalorenzo/three-agent-skills](https://github.com/emalorenzo/three-agent-skills) · linegel · cesartevisual | 88 · 37 · 35 | – | – | – · ISC · MIT | 작거나 멈춤 |

애니메이션 쪽 참고:

| 저장소 | 별 | 라이선스 | 메모 |
|---|---|---|---|
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | 20,398 | MIT | 2D 모션 |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | 10,165 | 저장소에 없음 | 영상 파일을 렌더함. Remotion 자체는 개인 · 직원 3명 이하만 무료 |
| [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills) | 151 | MIT | |

### 사라지거나 조심할 것

- OpenAI develop-web-game은 openai/skills에 있었지만 2026-04-23 커밋 `11c6438`("Remove curated frontend and web game skills (#370)")로 지워졌습니다.
- 12월에 인기 저장소의 설명을 그대로 베낀 별 0개짜리 복제 저장소가 여럿 생겼습니다. 악성코드를 퍼뜨리는 패턴일 수 있어 원 저장소에서만 설치합니다. 일부는 GitHub API 한도에 걸려 포크인지 확인하지 못했습니다.

### 이 PC에서 확인한 것 (2026-12-24)

- **WebGL2**: Chrome 159 · Edge 159 모두 헤드리스와 창 모드에서 ANGLE(Intel Graphics, Direct3D11)로 돕니다. requestAnimationFrame은 헤드리스 약 60fps, 창 모드 62fps입니다.
- **WebGPU**: `http://127.0.0.1` 같은 보안 컨텍스트에서만 `navigator.gpu`가 생기고(어댑터 intel xe-lpg), `setContent`로 연 페이지에는 없습니다.
- **영상 녹화**: Playwright로 녹화하려면 ffmpeg(`npx playwright install ffmpeg`)가 필요합니다. 설치하지 않았습니다.
- **결과 용량**: `docs/results`의 169회가 279MB였습니다. 실행 하나는 중앙값 1.1MB, 상위 10% 경계 2.6MB, 최대 19.8MB입니다. 사진이 가장 커서 jpg 146MB · png 64MB입니다. GitHub Pages 사이트 상한은 1GB입니다.

### GitHub Pages로 열 수 있나

- 정적 파일이면 열립니다. ES 모듈 페이지는 `file://`로는 열리지 않으므로 shots도 http로 엽니다.
- 빌드는 상대 경로(base `./`)로 해야 합니다. 서버, 로그인, API 키가 드는 기능은 쓸 수 없습니다.
- game-creator처럼 밖에 배포하는 단계가 있는 스킬은 "아무것도 올리지 말 것"이라는 벤치마크 공통 지시와 맞지 않습니다.

## 이 저장소에 준 영향

- 게임 · 애니메이션 장면 벤치마크 계획(RESUME 할 일 10번)의 변형과 뺀 것: [RESUME.md](../../RESUME.md)의 "게임 · 애니메이션 장면 벤치마크 계획"
- 공개본과 용량: [ADR 0006](../../docs/adr/0006-game-scene-public-copy.md). 찍기 방식: [ADR 0007](../../docs/adr/0007-game-scene-harness-controlled-capture.md)
- 별이 적은 새 스킬과 API 키가 드는 기능은 이번 비교에서 뺐습니다.

## 출처

- GitHub REST API `api.github.com/repos/<owner>/<repo>`와 각 저장소의 README · `SKILL.md` (2026-12-24)
- openai/skills 커밋 기록 (`11c6438`, 2026-04-23)
- 이 PC에서 playwright-core로 돌린 WebGL · WebGPU 확인 스크립트 (2026-12-24)
