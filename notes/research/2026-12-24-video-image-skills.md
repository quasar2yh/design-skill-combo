# Claude · Codex 영상 · 이미지 생성 스킬 (2026-12-24)

**질문**: 외부 계정 없이 Claude Code나 Codex만으로 영상과 사진을 만드는 스킬 가운데 인기 있는 것은 무엇이고, 무엇을 비교 대상으로 삼을 만한가?

**결론**
- 영상은 생성 모델이 아니라 에이전트가 쓴 코드를 로컬에서 렌더하는 스킬이 인기입니다. HeyGen HyperFrames(HTML→MP4)와 Remotion 공식 스킬(React→MP4)이 skills.sh 상위권을 나눠 갖고, 하반기 화제작도 대부분 이 둘이나 Three.js 위에 얹은 작업 흐름입니다.
- Claude에는 이미지 생성 기능이 없어, Claude만으로 만드는 이미지는 코드로 그린 그림(canvas-design 등)뿐입니다. 사진급 이미지를 외부 계정 없이 만드는 길은 Codex 내장 `$imagegen`(gpt-image-2, ChatGPT 요금제) 하나입니다.
- 인기 지표는 그대로 믿기 어렵습니다. skills.sh는 익명 설치 이벤트를 세고, 2026-12-21에 악성 스킬 약 4천 개가 드러났습니다.
- 독립 비교에서는 스킬 없는 Claude Code도 형식 검사를 모두 통과했습니다. 그래서 기준선이 꼭 있어야 하고, 차이는 룩 · 시간 · 소리 · 라이선스에서 봐야 합니다.

## 찾은 것

### 외부 계정 없이 되는 세 갈래

1. **코드로 렌더한 영상**: React · HTML/GSAP · Manim 코드를 헤드리스 Chrome · FFmpeg · Manim이 MP4로 뽑습니다.
2. **코드로 그린 이미지**: Python · p5.js · HTML 스크린숏으로 PNG · PDF · GIF를 만듭니다.
3. **Codex 내장 `image_gen`**: ChatGPT 요금제 로그인만으로 gpt-image-2를 씁니다.

그 밖의 Higgsfield · fal · Runway · Gemini 스킬은 외부 계정이나 API 키가 필요합니다.

### 주요 스킬 (별 · 설치 수는 2026-12-24 GitHub API · skills.sh에서 직접 읽음)

| 스킬 | 갈래 | 무엇으로 만드나 | 외부 계정 · 키 | 인기 | 나온 때 |
|---|---|---|---|---|---|
| [HyperFrames](https://github.com/heygen-com/hyperframes) | 1 영상 | HTML/GSAP → 프레임 캡처 → FFmpeg | 불필요 | 별 113,251 · `hyperframes` 약 200만 회 | 2026-03 |
| [Remotion 공식 스킬](https://github.com/remotion-dev/skills) | 1 영상 | React → Remotion | 불필요. 직원 3명 넘는 영리 기업은 유료 | 별 10,165 · `remotion-best-practices` 약 116만 회 | 2026-01 |
| [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | 1 (Remotion 위) | 페이지 캡처 → 샷 카드 → Remotion | 불필요 | 별 28,773 | 2026-07 |
| [explainer-video](https://github.com/doorlessai/explainer-video) | 1 영상 | Three.js · Canvas | 불필요 | 별 6,052 | 2026-12-06 |
| [ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | 1 편집 | FFmpeg 도구 41개 | 불필요 | 별 18,655 | 2026-09 |
| [canvas-design · algorithmic-art](https://github.com/anthropics/skills) | 2 이미지 | Python PNG/PDF · p5.js | 불필요 | 설치 159.9K · 109.9K | 2025-09 |
| Codex `$imagegen` | 3 Codex 내장 | gpt-image-2 | ChatGPT 요금제 | 기본 탑재 | 2026-04-21 |
| [wjb127/codex-image](https://github.com/wjb127/codex-image) 등 브리지 | 3 우회 | Claude Code → `codex exec` | ChatGPT 요금제 + Codex CLI | 최다 별 69 | 2026-04 이후 |
| [Higgsfield skills](https://github.com/higgsfield-ai/skills) | 외부 | Seedance · GPT Image · Nano Banana 등 | 유료 크레딧 | 별 2,254 | 2026-04 |
| [fal 공식 MCP](https://github.com/fal-ai/fal-mcp) | 외부 | 1,000개 넘는 모델 | fal 크레딧(OAuth) | 신생 | 2026-12-03 |

### 영상 렌더러 두 가지

- **HyperFrames** (Apache-2.0)
  - 렌더러가 프레임마다 `window.__hf.seek(time)`을 불러 찍고 FFmpeg로 인코딩합니다. 기본 애니메이션 런타임은 GSAP이고, Node.js 22.19 이상과 FFmpeg가 필요합니다.
  - 0.10.68(2026-12-24)까지 9개월에 755개 버전이 나왔습니다.
  - 프레임 정확 캡처(`beginFrame`)는 Linux 전용이고, Windows · macOS는 대체 경로로 찍습니다.
  - 느립니다. 15초 영상에 23.5분이 걸려 16개 스킬 가운데 가장 느렸습니다(AgentSkillsHub, 2차). iart.ai 비교에서는 첫 버전까지 39.7분이 걸렸지만(Remotion 25.9분) 블라인드 심사에서 6승 2무 0패로 이겼습니다(2차).
  - `SKILL.md`가 첫 실행 전에 사용 기록 전송을 알리고, 거절하지 않으면 보내라고 지시합니다.
- **Remotion** (소스 공개 라이선스)
  - 개인, 직원 3명 이하 영리 기업, 비영리, 평가 용도만 무료입니다. 라이선스 문서에 사용량 보고 항목이 있습니다.
  - node_modules가 712MB입니다(dev.to, 2차).
  - 에이전트가 스킬을 연 것은 8번 중 1번뿐이었습니다(iart.ai, 2차). Claude가 이미 Remotion을 잘 안다는 뜻입니다.
- 별 증가세는 11월 9일–12월 6일에 Remotion이 앞선 4주보다 +44.8%, HyperFrames가 −21.7%였습니다(AgentGid, 2차).

### 그 밖의 영상 스킬

- **두 렌더러 위의 작업 흐름**: anything2explainer(별 4.3k, PolyForm 비상업 라이선스), stickman-video-director(13.5k, MIT), GPT-code-video-skills(1.4k, 2026-12-12)
- **편집**: video-use(32.7k)는 ElevenLabs 키가 꼭 있어야 합니다.
- **이미 설치된 스킬의 영상 내보내기**: visual-explainer `generate-video`(음성 키가 없으면 자막만 입힌 무음 영상), huashu-design(60fps MP4 · GIF), archify(다이어그램 Story를 WebM · MP4로)
- **조건이 많은 것**: OpenMontage(AGPLv3, 키를 많이 씀)
- **멈춘 것**: Motion Canvas · Revideo(2026-07 이후 푸시 없음)

### 사진

- Codex `$imagegen`
  - API 키가 필요 없고, Codex 한도를 평균 3–5배 빨리 씁니다(OpenAI 문서).
  - 2026-04-21에 들어왔습니다. 이후 API에 GPT-Image-2.5 · 2.6이 나왔지만, Codex 문서는 아직 gpt-image-2라고 적고 모델을 고를 수 없습니다.
- Claude Code→Codex 브리지
  - 모두 작고 깨지기 쉽습니다.
  - `~/.codex/auth.json`을 직접 읽는 것도 있어 약관을 어길 소지가 있습니다(2차).
- Leonxlnx imagegen 스킬(약 38만 회)
  - 렌더러가 아니라 무엇을 그릴지 지시하는 연출 지침입니다.
  - 설치 수는 taste-skill 묶음 설치를 물려받은 것으로 보입니다.

### 외부 생성 모델의 비용

- Higgsfield로 10초 Seedance 2.5 영상을 만들면 720p $3.44, 1080p $7.87, 4K $13.77입니다. 1080p 한 편에 6–8분이 걸립니다(벤더 블로그, 2026-12-10).
- 모델 버전과 초당 가격은 출처마다 열 배까지 엇갈립니다. 에이전트는 재시도를 반복하므로, 비용을 보여 주고 승인을 받는 단계가 꼭 있어야 합니다.

### 인기 지표의 한계

- 저장소를 통째로 설치하면 그 안의 스킬마다 설치 수가 따로 올라갑니다. HyperFrames 스킬 55개를 합하면 2,070만 회입니다. 그래서 주력 스킬 하나끼리 비교해야 합니다.
- 2026-12-21 HN "4k malicious agent skills on skills.sh deliver a Windows infostealer"(334점). Vercel은 검증된 결과만 순위에 올리겠다고 했습니다.

## 이 저장소에 준 영향

- [RESUME](../../RESUME.md)의 영상 벤치마크 계획과 [ADR 0005](../../docs/adr/0005-videos-in-ai-play-repo-releases.md)
  - 변형: 기준선, hyperframes, remotion, visual-explainer-video, huashu-design
  - HyperFrames의 사용 기록 전송은 환경 변수로 끕니다.
  - 다른 실행과 같은 Windows에서 돌립니다.
- 이미지 벤치마크는 아직 없습니다. 한다면 코드 이미지 트랙(canvas-design, HTML→PNG)과 픽셀 생성 트랙(Codex `$imagegen` 대 Claude Code + 브리지)을 나눕니다.
- 설치는 1차 저장소에서만 하고, 커밋과 npm 버전을 고정하고, `SKILL.md`를 직접 읽습니다.

## 출처

- [HyperFrames README](https://github.com/heygen-com/hyperframes), [HeyGen Research](https://www.heygen.com/research/html-to-video), [hyperframes SKILL.md](https://raw.githubusercontent.com/heygen-com/hyperframes/main/skills/hyperframes/SKILL.md)
- [remotion-dev/skills](https://github.com/remotion-dev/skills), [Remotion LICENSE.md](https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md)
- [awesome-claude-video-skills (AgentSkillsHub)](https://github.com/zhuyansen/awesome-claude-video-skills), [iart.ai](https://www.iart.ai/blog/hyperframes-vs-remotion), [dev.to 비교](https://dev.to/noaman/picking-a-claude-motion-skill-blind-we-ran-both-on-one-brief-mnh), [AgentGid](https://agentgid.com/news/analysis/hyperframes-vs-remotion-skills-installs-december-2026/)
- [skills.sh](https://skills.sh/), [HN 악성 스킬 스레드](https://news.ycombinator.com/item?id=50992330)
- [OpenAI 이미지 생성 문서](https://learn.chatgpt.com/docs/image-generation), [anthropics/skills](https://github.com/anthropics/skills), [Higgsfield 블로그](https://higgsfield.ai/blog/Generate-AI-Videos-From-Claude-with-Higgsfield-MCP)
- 긴 원문 보고서와 영어 중간 메모 4개: git 밖 `work/research/2026-12-24-video-image-skills/`
