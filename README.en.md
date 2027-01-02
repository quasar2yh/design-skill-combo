# Design Skill Combo

[한국어](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

**A benchmark harness that runs the same prompt in Claude Code and Codex CLI with different skills, models, and effort levels, then puts the results side by side.**

[Open the results gallery](https://quasar2yh.github.io/design-skill-combo/) · [Detailed results](RESULTS.md) (Korean)

The prompts, the gallery and the result notes are written in Korean. This page translates the README only.

![The diagram prompt run with each skill, side by side](docs/compare/diagram.jpg)

## Features

- **Three kinds of variants**: `baseline` uses the model alone, `auto` installs every skill and lets the model pick, and each skill variant forces one skill with `/plugin:skill`. All run under the same conditions.
- **FSS (full skill stack)**: after the prompt has produced a result, the same conversation calls the sub-skills of a skill pack one by one to improve it. Five three.js skill packs come with a prompt per step, and the gallery shows them all.
- **Isolated runs**: every run starts in an empty temporary folder. The runner's own skills, plugins, MCP servers and CLAUDE.md are left out; only the plugins the variant names are loaded. Skills are pinned to a commit SHA.
- **Automatic capture**: each run records time, cost (converted at API prices), turns and tokens, the skills the model actually called, the files it wrote and the full transcript in `meta.json`, and screenshots the resulting HTML in a browser.
- **Requirement checks**: write the items a prompt asks for as regular expressions, and the harness finds missing items, clipped text and JS errors on the rendered page.
- **Game and animation scene measurements**: the harness drives the page's clock, so every result is captured at the same moments, and every game gets the same input. It also measures frame rate, blank screens and console errors, and whether a scene plays by itself and loops.
- **Automatic evaluation**: each run gets a score and a reason per criterion from its category's rubric (blueprint · explanation · data · UX/UI · slides), adding up to an overall score out of 100. The evaluation model sees screenshots and measurements without knowing which model or skill made the result. Games and animation scenes are not scored; people pick between them in the tournament.
- **Comparison gallery**, published on GitHub Pages:
  - a start page to pick a medium (web pages, slides, games or animation scenes), and a strip on top of every page to jump to another medium
  - a thumbnail gallery and live side-by-side comparison of up to four results
  - an evaluation tab (web pages and slides): rankings by overall score, best result, token efficiency and the key criterion, with a quality–token scatter plot
  - a tournament: pick between results with their conditions hidden, one game at a time, until one champion is left. Likes and champions can be gathered anonymously, without sign-in.
- **Resumable**: runs that already succeeded are skipped; runs stopped by a usage limit keep their conversation and files, and the same command continues them where they stopped.

## Comparison images

Each tile is the first screen (1440px) of a result's HTML, with time, cost and the number of requirements met above it. In the gallery you can open the full page and click through it.

**Wireframe**: three mobile directions for "Moeum", a made-up neighbourhood rental service

![Wireframe comparison](docs/compare/wireframe.jpg)

**Prototype**: a clickable mobile prototype of Moeum's rental request flow

![Prototype comparison](docs/compare/prototype.jpg)

**Landing page**: Moeum's service landing page, for desktop and mobile

![Landing page comparison](docs/compare/landing.jpg)

<details>
<summary><b>Code structure · rules explainer · Mermaid · data chart · model and effort comparison</b></summary>

![Code structure diagram comparison](docs/compare/repo-diagram.jpg)

![Rules explainer comparison](docs/compare/explainer.jpg)

![Mermaid comparison](docs/compare/mermaid-redraw.jpg)

![Data chart comparison](docs/compare/data-chart.jpg)

![Diagram: models and effort](docs/compare/diagram-models.jpg)

![Wireframe: models and effort](docs/compare/wireframe-models.jpg)

![Prototype: models and effort](docs/compare/prototype-models.jpg)

![Landing page: models and effort](docs/compare/landing-models.jpg)

![Code structure diagram: models and effort](docs/compare/repo-diagram-models.jpg)

![Rules explainer: models and effort](docs/compare/explainer-models.jpg)

![Mermaid: models and effort](docs/compare/mermaid-redraw-models.jpg)

![Data chart: models and effort](docs/compare/data-chart-models.jpg)

</details>

## Summary of results

These are the results of 110 runs of the 8 web page prompts (94 Claude, 16 GPT). Nine diagram conditions ran two or three times, Opus `high` with no skill ran twice on the other six prompts apart from the wireframe, and everything else ran once, so read this as a tendency rather than a ranking. Tables and per-prompt notes are in [RESULTS.md](RESULTS.md).

- **Automatic evaluation** (Opus 5.5 `high`) scored all 110 runs. Skills beat the model-only Opus `high` run on the wireframe, the data chart and the repository diagram, and scored lower on the diagram and Mermaid. On the landing page it depended on the skill. Repeating the same condition moved the score by up to 27 points, so a few points between single runs is not a ranking.
- Nearly every run met all of its requirements, and the data chart and explainer pages, whose numbers we recalculated, were all correct. What the skills changed was less the content than **the presentation**: layout, style, and devices such as flow players and direction switchers.
- `auto` picked a fitting skill by itself (diagram → diagram-design, Mermaid → import-mermaid, explainer → archify, landing page → taste-skill, everything else → effective-html). For the repository diagram it called no skill at all.
- Sonnet `high` and Opus `low` with no skill were cheaper and faster than Opus `high` skill runs, and still met nearly every requirement. In the diagram runs repeated on one version, diagram-design cost 2.9 times as much as Sonnet and 1.9 times as much as Opus `low`.
- The other six prompts also ran once each with no skill on Sonnet and Haiku `high` and on Opus `low` and `medium`. All 24 runs got the required behavior and numbers right. Per-prompt averages ranged from 1.5 min · $0.41 for Opus `low` to 4.4 min · $1.03 for `medium` (Haiku: $0.08). Opus `high` on the same version averaged 8.0 min · $1.89, 1.8 times the time and cost of `medium`, but the average evaluation scores were within 3 points of each other. The differences were in the finish, such as a tidy layout or clickable extras.
- For the wireframe, raising Opus effort from `low` to `max` roughly doubled the time and cost at each step, while the requirements met and the directions stayed about the same. In the repeated diagram runs, `low` and `medium` were nearly equal ($0.93 and $1.02 on average) and the cost doubled at `high` ($1.99).
- taste-skill, a skill for websites, took 57–97 minutes and $8–13 for one landing page. The other variants took about 15 minutes and $3.
- Repeating the diagram runs gave quite different times and costs from the first runs. On Opus `high`, the model-only and diagram-design runs took less than half the time at 53–66% of the cost, while `low` cost 19–25% more and archify 87% more. The Claude Code version also changed in between, so compare time and cost only between runs on the same version.

## Run environment

Variants differ in only two things: **the plugins they load and the skill call put before the prompt**. Everything else is the same.

| Variant | Plugins loaded | Prompt |
|---|---|---|
| `baseline` | none | as written |
| `auto` | all 5 | as written; the model decides whether to use a skill |
| `auto-slides` | all 8, with the three slide skills | for the slide prompts; as written |
| `threejs-skills` | that one plugin | as written; it has no entry skill to call first, so the model picks from its skills |
| any other skill variant | the one plugin that holds the skill | prefixed with `/plugin:skill` |

The table describes the basic mode. The FSS mode (`--modes fss`) sends one more message per sub-skill after the prompt, and the step-prompt mode (`--modes steps`) sends the same messages without any skill. Both are used only with the detailed requests (`-full` prompts), and the gallery lists them under those.

- **Installed skills do not reach baseline.** Each run starts a fresh `claude -p` conversation in an empty temporary folder outside the repository. The conversation is kept only to continue a run that a usage limit stopped, and is deleted when the run is finished.
  - `--setting-sources project` keeps your user settings (`~/.claude`) out.
  - The folder is outside the repository, so this repository's `.claude/settings.json` is not read either.
  - `--plugin-dir` adds only the plugins the variant names.
- Claude Code's bundled skills are turned off and no MCP servers are attached. The baseline model gets no skill list, so it cannot call a skill on its own.
- The system prompt, shared instructions, allowed tools and time and cost limits are the same for every variant. A preset can set its own limits, and runs at effort `max` have none. API keys of outside generation services (Tripo, Gemini, ElevenLabs) are not passed to a run. Baseline is Claude Code without skills, not the bare model through the API.
- The skill and plugin lists that Claude Code reports when a run starts are saved in `meta.json`, so you can check that nothing slipped in.

Per-flag details, how Codex CLI runs are isolated, a check command and the limits are in [HOW-IT-WORKS.md](HOW-IT-WORKS.md) (Korean).

## Install and run it yourself

### 1. Requirements

- Node.js 20 or later, git
- The [Claude Code](https://code.claude.com/docs/en/setup) CLI. It needs a Pro or higher plan, or a Console account. After installing, run `claude` once and sign in in the browser.

  ```bash
  curl -fsSL https://claude.ai/install.sh | bash   # macOS, Linux, WSL
  irm https://claude.ai/install.ps1 | iex          # Windows PowerShell
  ```

  If `claude` is not on your PATH, set `CLAUDE_BIN` to its path (the binary bundled with the VS Code extension is found automatically).
- [Codex CLI](https://github.com/openai/codex) 0.176.0 or later, only for GPT models. After installing, run `codex` and choose "Sign in with ChatGPT". Set `CODEX_BIN` to choose another executable.

  ```bash
  npm install -g @openai/codex
  ```

- Chrome or Edge for screenshots. If you have neither, run `npx playwright install chromium`.

### 2. Install

```bash
git clone https://github.com/quasar2yh/design-skill-combo.git
cd design-skill-combo
npm ci                 # installs Playwright for screenshots
npm run setup          # fetches the 13 skills at pinned commits and installs them inside this repository
npm run doctor         # checks requirements, sign-in and the skill install in one go
```

`npm run doctor` tells you how to fix anything that is missing. The benchmark also checks the Claude Code sign-in before it starts.

#### Where the skills are installed

`npm run setup` installs only inside this repository, not in your user folders (`~/.claude`, `~/.codex`). Skill versions are pinned by commit under `skills` in [bench.config.json](bench.config.json).

| Location | Used for | git |
|---|---|---|
| `.cache/plugins/` | Benchmark runs. Each variant loads only the plugins it needs, with `--plugin-dir` | ignored |
| `.claude/settings.json` | Turns the eight plugins on, at project scope, for Claude Code sessions opened in this repository | tracked |
| `.claude/settings.local.json` | This machine's path to the plugin folder above | ignored |
| `.agents/skills/design-skill-combo/` | Skills for Codex sessions opened in this repository | ignored |

- **Update**: change the commit in `bench.config.json` and run `npm run setup` again.
- **Remove**: `npm run setup -- --remove` deletes the untracked files and registrations above and returns the repository to its freshly cloned state.
- **Benchmark only**: `npm run setup -- --bench-only` builds only `.cache/plugins/` and registers nothing for Claude Code or Codex sessions.
- Claude Code sessions in this repository always carry the descriptions of the eight plugins (32 skills), about 2,500 tokens.
- The five skill packs for games and animation scenes (140 skills) stay in `.cache/plugins/` only. Their descriptions are too long to put in every session, so they are not registered (`benchOnly` in `bench.config.json`).
- Benchmark runs start in an empty folder every time, so they read neither the skills in your user folders nor this repository's project settings. If skills with the same names are also in your user folders, `npm run doctor` tells you.

### 3. Run

```bash
# Preview what would run
npm run bench -- --preset standard --dry-run

# The standard matrix, 22 runs (skills, models, effort; mostly Opus, so it takes time and usage)
npm run bench -- --preset standard

# Only the combinations you want
npm run bench -- --prompt diagram --variants baseline,archify,diagram-design --models opus,sonnet --efforts high

# Your own prompt (saved as prompts/<id>.md, then run)
npm run bench -- --id coffee-landing --text "Build an HTML landing page for a made-up coffee subscription service" --variants baseline,auto,taste-skill

# Repeat the same condition 3 times to see the spread
npm run bench -- --prompt wireframe --variants baseline --repeat 3
```

If it stops halfway, run the same command again: successful runs are skipped and the rest continue. A run stopped by a usage limit continues where it stopped; a run that stopped for any other reason starts over.

Add `--modes fss` to have a skill pack's sub-skills used one after another. It sends many messages, so it takes more time and money.

```bash
npm run bench -- --prompt game-runner-full --variants threejs-graphics --modes fss --timeout 240 --budget 60
```

The GPT pilot compares baseline and named-skill runs on `diagram`, `wireframe`, and `data-chart` at high effort across GPT-6.1 Terra, GPT-6.1 Sol, GPT-6.2 Sol, GPT-6.2 Astra, and GPT-6.3 Astra. That makes 30 pilot runs. The full matrix has 190 runs across all eight prompts and their skill variants.

The `gpt-pilot-xhigh` preset compares GPT-6.2 Sol and GPT-6.3 Astra at extra high effort on the same three prompts, with baseline and named-skill runs.

```bash
npm run bench -- --preset gpt-pilot --dry-run
npm run bench -- --preset gpt-pilot --concurrency 1
npm run bench -- --preset gpt-pilot-xhigh --concurrency 1
npm run bench -- --preset skills,prototype,features --models gpt --concurrency 1
```

### 4. See the results

```bash
npm run shots          # screenshots of the result HTML + requirement checks
npm run judge          # automatic evaluation against the rubrics (only runs without a current one; runs through Claude Code)
npm run public         # for games and animation scenes, keep the files the page uses and the source code; the rest moves to work/full/
npm run site           # rebuild the gallery data (docs/results/index.json) and the RESULTS.md table
npm run update         # shots → judge → public → site in one go
npm run compare        # rebuild the README comparison images (docs/compare/*.jpg)
npm run serve          # open the gallery at http://localhost:4173
```

### Options

| Option | Default | Description |
|---|---|---|
| `--preset` | – | A `presets` name from `bench.config.json`; several separated by commas (`standard`, `prototype`, `features`, `features-models`, `game-pilot`, `scene-pilot`, `games`, `scenes`, `scenes-genres`, `games-max`, `scenes-max`, `fss-pilot`, one preset per prompt) |
| `--prompt` | every prompt | A file name in `prompts/`, without the extension |
| `--variants` | `baseline` | Keys of `variants` in `bench.config.json` |
| `--models` | Preset values or `opus` | Model IDs or the `gpt` group in `bench.config.json`. Overrides the preset’s model list when supplied. |
| `--efforts` | `high` | `low`, `medium`, `high`, `xhigh`, `max` |
| `--modes` | `basic` | `basic`, `fss` (the sub-skills one by one), `steps` (the same messages without skills). Modes other than `basic` work only with `-full` prompts, and `fss` only for variants with a file in `prompts/fss/` |
| `--steps-of` | – | The skill pack whose messages `--modes steps` sends (for example `threejs-graphics`) |
| `--repeat` | 1 | Runs per condition |
| `--concurrency` | 3 | Runs at the same time |
| `--timeout` | from the preset, or 40; none at effort `max` | Time limit per run, in minutes |
| `--budget` | from the preset, or 25; none at effort `max` | Claude Code cost cap per run in USD (`--max-budget-usd`) |
| `--force` | – | Rerun results that already succeeded |
| `--restart` | – | Start runs stopped by a usage limit over instead of continuing them |

### Add a skill

Add the repository and commit to `skills` in `bench.config.json`, add a variant to `variants`, then run `npm run setup`.

```jsonc
"skills": {
  "my-skill": { "repo": "https://github.com/me/my-skill", "commit": "<sha>", "pluginDir": ".", "pluginName": "my-skill", "license": "MIT" }
},
"variants": {
  "my-skill": { "label": "my-skill", "plugins": ["my-skill"], "invoke": "my-skill:my-skill" }
}
```

If the repository has no `.claude-plugin/plugin.json` and only a `SKILL.md` folder, use `"wrap": { "name": "my-skill", "version": "1.0.0", "skills": ["path/to/skill-folder"] }` in place of `pluginDir` and a manifest is generated (archify is set up this way). For many folders, write a pattern such as `"skills/*"`. Add `"benchOnly": true` to use a skill in benchmark runs only, without registering it for sessions.

### Add requirement checks

In [`checks/<prompt>.json`](checks/), give each item the regular expressions to find in the rendered text. An item passes when every pattern in `all` matches.

```json
{ "requirements": [
  { "id": "clients", "label": "Three client apps", "all": ["고객\\s*앱", "사장님", "라이더\\s*앱"] }
] }
```

Prompts that need input files can keep them in [`fixtures/<prompt>/`](fixtures/); they are copied into the run folder.

## Skills included by default

| Skill | Repository @ commit | What it does |
|---|---|---|
| effective-html | [plannotator/effective-html @ `5ce160a`](https://github.com/plannotator/effective-html/tree/5ce160a3e76dc1c0f9301f8a1903704ec607636a) | Skills for single-file HTML deliverables (an `html` router plus wireframe, prototype and diagram specialists) |
| archify | [tt-a1i/archify @ `3dccf81`](https://github.com/tt-a1i/archify/tree/3dccf81688933b5a019b2487c806ccf2c54e840b) | JSON intermediate form → validated interactive diagram HTML |
| diagram-design | [cathrynlavery/diagram-design @ `8a6398c`](https://github.com/cathrynlavery/diagram-design/tree/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6) | Editorial-style HTML/SVG diagrams; imports Mermaid and others |
| visual-explainer | [nicobailon/visual-explainer @ `916b212`](https://github.com/nicobailon/visual-explainer/tree/916b21212eac7ed002d00ef5dd12695099775521) | Figure-first explainer pages (flow charts, steppers, comparisons) |
| taste-skill | [Leonxlnx/taste-skill @ `952435f`](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0) | Website front ends that don't look AI-made, with a browser check gate |
| frontend-slides | [zarazhangrui/frontend-slides @ `9906a34`](https://github.com/zarazhangrui/frontend-slides/tree/9906a34d640d2111f724544cbc50f7f130569ae1) | HTML slide decks; pick a style from visual previews, convert PPTX |
| huashu-design | [alchaincyf/huashu-design @ `6ac2c1c`](https://github.com/alchaincyf/huashu-design/tree/6ac2c1cd578d84efe7064cafaaf8b99e152785d8) | Prototypes, slides and animations made in HTML |
| html-ppt | [lewislulu/html-ppt-skill @ `fd16290`](https://github.com/lewislulu/html-ppt-skill/tree/fd1629067909ff55b36b905476de4e5f26062a1f) | Template-based HTML slides (many themes, layouts and animations) |
| threejs-skills | [CloudAI-X/threejs-skills @ `9dd1234`](https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6) | Guides to three.js, one per feature (18 skills) |
| threejs-graphics | [scottstts/Threejs-Awesome-Graphics-Agent-Skills @ `9384ecd`](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills/tree/9384ecd3073733427b21748eb07d10b288142392) | three.js graphics techniques with a router (28 skills) |
| threejs-game-skills | [majidmanzarpour/threejs-game-skills @ `def2d5b`](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9) | Making three.js games, with a director skill (10 skills) |
| awesome-gamedev | [gamedev-skills/awesome-gamedev-agent-skills @ `2edd54a`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be) | Skills for game development in general (83 skills) |
| threejs-cinematic | [michaelheina/threejs-cinematic-skill-for-agents @ `97cabb3`](https://github.com/michaelheina/threejs-cinematic-skill-for-agents/tree/97cabb3a2703d4793ac7ae94aba950fd8318267a) | Directing cinematic three.js scenes |

## Result folder layout

```
docs/
  index.html                         the gallery's start page: pick a medium (GitHub Pages)
  web/, slides/, games/, scenes/     a gallery per medium (web pages, slides, games, animation scenes)
  compare/<prompt>.jpg               README comparison images (npm run compare)
  share/<run-id>.html                share pages for tournament champions (npm run site)
  results/index.json                 summary of every run (npm run site)
  results/<prompt>/<run-id>/
    meta.json                        metrics, skills loaded and called, file list
    eval.json                        evaluation scores and reasons (npm run judge)
    command.txt                      the CLI command that ran
    response.md                      the model's last reply
    transcript.jsonl                 the full stream (local paths, user name and Claude account email anonymised)
    output/…                         the files the model wrote, as they are (games and scenes: only what the page uses, and the source code)
    shots/<n>.jpg, <n>.full.jpg      screenshots (first screen, full page; games and scenes: the cover frame and the timed frames)
```

To pick up an earlier experiment, see [RESUME.md](RESUME.md) (Korean). To gather likes and champions from many people, follow [votes/SETUP.md](votes/SETUP.md) (Korean).

## License

The harness code is MIT. The compared skills belong to their authors and follow their own licenses (they are downloaded at run time and not included in this repository). The outputs in `docs/results/` were produced by those skills and Claude from made-up prompts. Libraries such as three.js and external assets inside them follow their own licenses.
